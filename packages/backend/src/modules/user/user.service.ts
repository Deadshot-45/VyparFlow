/**
 * User Service
 * 
 * Handles user management within a tenant.
 */

import prisma from '../../prisma/client';
import { hashPassword } from '../auth/auth.service';
import {
  NotFoundError,
  ConflictError,
  ForbiddenError,
} from '../../utils/errors';
import { ErrorCode } from '@vyaparflow/shared-types';
import { CreateUserInput, UpdateUserInput, ChangeUserRoleInput, UserListQuery } from '@vyaparflow/shared-types';

/**
 * Create user (invite)
 */
export async function createUser(tenantId: string, input: CreateUserInput, inviterId: string) {
  // Check if user already exists in tenant
  const existing = await prisma.user.findFirst({
    where: {
      email: input.email.toLowerCase(),
      tenantId,
    },
  });

  if (existing) {
    throw new ConflictError('User with this email already exists in tenant', ErrorCode.EMAIL_ALREADY_EXISTS);
  }

  // Check if inviter has permission to invite this role
  const inviter = await prisma.user.findUnique({
    where: { id: inviterId },
    select: { role: true },
  });

  if (!inviter) {
    throw new NotFoundError('Inviter', ErrorCode.USER_NOT_FOUND);
  }

  // Only OWNER can create OWNER/ADMIN, ADMIN can create MEMBER/VIEWER
  if (input.role === 'OWNER' && inviter.role !== 'OWNER') {
    throw new ForbiddenError('Only owners can create owner users');
  }

  if (input.role === 'ADMIN' && !['OWNER', 'ADMIN'].includes(inviter.role)) {
    throw new ForbiddenError('Insufficient permissions to create admin user');
  }

  // Generate temporary password (in real app, send invitation email)
  const tempPassword = Math.random().toString(36).slice(-12);
  const passwordHash = await hashPassword(tempPassword);

  const user = await prisma.user.create({
    data: {
      email: input.email.toLowerCase(),
      passwordHash,
      firstName: input.firstName,
      lastName: input.lastName,
      role: input.role,
      status: input.sendInvitation ? 'PENDING' : 'ACTIVE',
      tenantId,
    },
  });

  // TODO: Send invitation email if sendInvitation is true

  return user;
}

/**
 * Get user by ID within tenant
 */
export async function getUserById(tenantId: string, id: string) {
  const user = await prisma.user.findFirst({
    where: {
      id,
      tenantId,
    },
  });

  if (!user) {
    throw new NotFoundError('User', ErrorCode.USER_NOT_FOUND);
  }

  return user;
}

/**
 * List users in tenant with pagination
 */
export async function listUsers(tenantId: string, query: UserListQuery) {
  const { page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'desc', role, status, search } = query;

  const where: Record<string, unknown> = { tenantId };

  if (role) {
    where.role = role;
  }

  if (status) {
    where.status = status;
  }

  if (search) {
    where.OR = [
      { email: { contains: search, mode: 'insensitive' } },
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  return {
    items: users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

/**
 * Update user
 */
export async function updateUser(tenantId: string, id: string, input: UpdateUserInput, requesterId: string) {
  const user = await getUserById(tenantId, id);
  const requester = await prisma.user.findUnique({
    where: { id: requesterId },
    select: { role: true, id: true },
  });

  if (!requester) {
    throw new NotFoundError('Requester', ErrorCode.USER_NOT_FOUND);
  }

  // Check permissions
  if (requester.id !== id) {
    // Updating another user
    if (requester.role === 'VIEWER') {
      throw new ForbiddenError('Viewers cannot update other users');
    }

    if (requester.role === 'MEMBER') {
      throw new ForbiddenError('Members cannot update other users');
    }

    if (requester.role === 'ADMIN' && user.role === 'OWNER') {
      throw new ForbiddenError('Admins cannot update owners');
    }

    if (input.role && !['OWNER', 'ADMIN'].includes(requester.role)) {
      throw new ForbiddenError('Insufficient permissions to change role');
    }

    if (input.role === 'OWNER' && requester.role !== 'OWNER') {
      throw new ForbiddenError('Only owners can assign owner role');
    }

    if (input.role === 'ADMIN' && requester.role !== 'OWNER') {
      throw new ForbiddenError('Only owners can assign admin role');
    }

    if (input.status && !['OWNER', 'ADMIN'].includes(requester.role)) {
      throw new ForbiddenError('Insufficient permissions to change status');
    }
  } else {
    // Updating self - can only update name
    if (input.role || input.status) {
      throw new ForbiddenError('Cannot change own role or status');
    }
  }

  return prisma.user.update({
    where: { id },
    data: {
      firstName: input.firstName,
      lastName: input.lastName,
      role: input.role,
      status: input.status,
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      status: true,
      lastLoginAt: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

/**
 * Change user role
 */
export async function changeUserRole(tenantId: string, id: string, input: ChangeUserRoleInput, requesterId: string) {
  const user = await getUserById(tenantId, id);
  const requester = await prisma.user.findUnique({
    where: { id: requesterId },
    select: { role: true },
  });

  if (!requester) {
    throw new NotFoundError('Requester', ErrorCode.USER_NOT_FOUND);
  }

  // Prevent self-demotion from OWNER
  if (requesterId === id && user.role === 'OWNER' && input.role !== 'OWNER') {
    throw new ForbiddenError('Owners cannot demote themselves');
  }

  // Check permissions
  if (requester.role === 'VIEWER' || requester.role === 'MEMBER') {
    throw new ForbiddenError('Insufficient permissions to change roles');
  }

  if (requester.role === 'ADMIN') {
    if (user.role === 'OWNER') {
      throw new ForbiddenError('Admins cannot change owner roles');
    }
    if (input.role === 'OWNER' || input.role === 'ADMIN') {
      throw new ForbiddenError('Admins can only assign member/viewer roles');
    }
  }

  return prisma.user.update({
    where: { id },
    data: { role: input.role },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      status: true,
      lastLoginAt: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

/**
 * Delete user (remove from tenant)
 */
export async function deleteUser(tenantId: string, id: string, requesterId: string) {
  const user = await getUserById(tenantId, id);
  const requester = await prisma.user.findUnique({
    where: { id: requesterId },
    select: { role: true },
  });

  if (!requester) {
    throw new NotFoundError('Requester', ErrorCode.USER_NOT_FOUND);
  }

  // Prevent self-deletion
  if (requesterId === id) {
    throw new ForbiddenError('Cannot delete yourself');
  }

  // Check permissions
  if (requester.role === 'VIEWER' || requester.role === 'MEMBER') {
    throw new ForbiddenError('Insufficient permissions to delete users');
  }

  if (requester.role === 'ADMIN' && user.role === 'OWNER') {
    throw new ForbiddenError('Admins cannot delete owners');
  }

  // Don't allow deleting the last owner
  if (user.role === 'OWNER') {
    const ownerCount = await prisma.user.count({
      where: { tenantId, role: 'OWNER' },
    });
    if (ownerCount <= 1) {
      throw new ForbiddenError('Cannot delete the last owner');
    }
  }

  return prisma.user.delete({
    where: { id },
  });
}