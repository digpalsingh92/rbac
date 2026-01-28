/**
 * Permissions Module
 * 
 * Exports all permission-related constants, types, and utilities.
 * Import from this file for a clean interface.
 */

export { PERMISSIONS, Permission, ALL_PERMISSIONS } from './constants';
export { ROLES, Role, ROLE_PERMISSIONS, roleHasPermission, getPermissionsForRole } from './roles';
