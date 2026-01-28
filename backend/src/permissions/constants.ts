export const PERMISSIONS = {
  // Property permissions
  PROPERTY_CREATE: 'property:create',
  PROPERTY_VIEW: 'property:view',
  PROPERTY_UPDATE: 'property:update',
  PROPERTY_DELETE: 'property:delete',
  
  // Tenant permissions
  TENANT_CREATE: 'tenant:create',
  TENANT_UPDATE: 'tenant:update',
  
  // Rent permissions
  RENT_VIEW: 'rent:view',
  RENT_COLLECT: 'rent:collect',
} as const;

// Create a type from the permission values
export type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS];

// Array of all permissions for validation
export const ALL_PERMISSIONS: Permission[] = Object.values(PERMISSIONS);
