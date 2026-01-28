/**
 * Role Definitions and Permission Mapping
 * 
 * This file defines:
 * 1. Available roles in the system
 * 2. Which permissions each role has
 * 
 * The mapping is centralized here for easy maintenance and auditing.
 */

import { PERMISSIONS, Permission, ALL_PERMISSIONS } from './constants';

// Define available roles as constants
export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  OWNER: 'OWNER',
  MANAGER: 'MANAGER',
} as const;

export type Role = typeof ROLES[keyof typeof ROLES];



export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  // Super Admin has ALL permissions - they can do anything
  [ROLES.SUPER_ADMIN]: ALL_PERMISSIONS,
  
  // Owner can manage properties and tenants, but only view rent
  [ROLES.OWNER]: [
    PERMISSIONS.PROPERTY_CREATE,
    PERMISSIONS.PROPERTY_VIEW,
    PERMISSIONS.PROPERTY_UPDATE,
    PERMISSIONS.PROPERTY_DELETE,
    PERMISSIONS.TENANT_CREATE,
    PERMISSIONS.TENANT_UPDATE,
    PERMISSIONS.RENT_VIEW,
  ],
  
  // Manager has limited access - can view properties, manage tenants, collect rent
  [ROLES.MANAGER]: [
    PERMISSIONS.PROPERTY_VIEW,
    PERMISSIONS.TENANT_CREATE,
    PERMISSIONS.TENANT_UPDATE,
    PERMISSIONS.RENT_COLLECT,
  ],
};

/**
 * Check if a role has a specific permission
 * 
 * @param role - The role to check
 * @param permission - The permission to verify
 * @returns boolean - true if the role has the permission
 */
export function roleHasPermission(role: Role, permission: Permission): boolean {
  const permissions = ROLE_PERMISSIONS[role];
  return permissions?.includes(permission) ?? false;
}

/**
 * Get all permissions for a role
 * 
 * @param role - The role to get permissions for
 * @returns Permission[] - Array of permissions
 */
export function getPermissionsForRole(role: Role): Permission[] {
  return ROLE_PERMISSIONS[role] || [];
}
