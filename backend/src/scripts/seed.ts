import mongoose from 'mongoose';
import { config } from '../config';
import { User, Property, PropertyUser, PROPERTY_ROLES } from '../models';
import { ROLES } from '../permissions';
import { connectDatabase } from '../utils/database';

async function seed(): Promise<void> {
  try {
    await connectDatabase();
    await User.deleteMany({});
    await Property.deleteMany({});
    await PropertyUser.deleteMany({});
    console.log('Cleared existing data');
    
    // Create users
    const superAdmin = await User.create({
      email: 'admin@example.com',
      password: 'password123',
      name: 'Super Admin',
      role: ROLES.SUPER_ADMIN,
    });
    console.log('Created Super Admin:', superAdmin.email);
    
    const owner1 = await User.create({
      email: 'owner1@example.com',
      password: 'password123',
      name: 'John Owner',
      role: ROLES.OWNER,
    });
    console.log('Created Owner 1:', owner1.email);
    
    const owner2 = await User.create({
      email: 'owner2@example.com',
      password: 'password123',
      name: 'Jane Owner',
      role: ROLES.OWNER,
    });
    console.log('Created Owner 2:', owner2.email);
    
    const manager1 = await User.create({
      email: 'manager1@example.com',
      password: 'password123',
      name: 'Mike Manager',
      role: ROLES.MANAGER,
    });
    console.log('Created Manager 1:', manager1.email);
    
    const manager2 = await User.create({
      email: 'manager2@example.com',
      password: 'password123',
      name: 'Sarah Manager',
      role: ROLES.MANAGER,
    });
    console.log('Created Manager 2:', manager2.email);
    
    // Create properties
    const property1 = await Property.create({
      name: 'Sunset Apartments',
      address: '123 Sunset Blvd, Los Angeles, CA 90028',
      description: 'Luxury apartment complex with 50 units',
      owner: owner1._id,
    });
    console.log('Created Property 1:', property1.name);
    
    const property2 = await Property.create({
      name: 'Downtown Lofts',
      address: '456 Main Street, San Francisco, CA 94102',
      description: 'Modern loft spaces in the heart of downtown',
      owner: owner1._id,
    });
    console.log('Created Property 2:', property2.name);
    
    const property3 = await Property.create({
      name: 'Harbor View Condos',
      address: '789 Harbor Drive, San Diego, CA 92101',
      description: 'Oceanfront condominiums with stunning views',
      owner: owner2._id,
    });
    console.log('Created Property 3:', property3.name);
    
    // Create PropertyUser relationships
    
    // Owner 1 owns Property 1 and Property 2
    await PropertyUser.create({
      user: owner1._id,
      property: property1._id,
      role: PROPERTY_ROLES.OWNER,
    });
    await PropertyUser.create({
      user: owner1._id,
      property: property2._id,
      role: PROPERTY_ROLES.OWNER,
    });
    
    // Owner 2 owns Property 3
    await PropertyUser.create({
      user: owner2._id,
      property: property3._id,
      role: PROPERTY_ROLES.OWNER,
    });
    
    // Manager 1 manages Property 1 and Property 3
    await PropertyUser.create({
      user: manager1._id,
      property: property1._id,
      role: PROPERTY_ROLES.MANAGER,
    });
    await PropertyUser.create({
      user: manager1._id,
      property: property3._id,
      role: PROPERTY_ROLES.MANAGER,
    });
    
    // Manager 2 manages Property 2
    await PropertyUser.create({
      user: manager2._id,
      property: property2._id,
      role: PROPERTY_ROLES.MANAGER,
    });
    
    console.log('Created PropertyUser relationships');
    
    console.log('\n✅ Seed completed successfully!\n');
    console.log('Test Accounts:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Super Admin: admin@example.com / password123');
    console.log('Owner 1:     owner1@example.com / password123 (owns: Sunset Apartments, Downtown Lofts)');
    console.log('Owner 2:     owner2@example.com / password123 (owns: Harbor View Condos)');
    console.log('Manager 1:   manager1@example.com / password123 (manages: Sunset Apartments, Harbor View Condos)');
    console.log('Manager 2:   manager2@example.com / password123 (manages: Downtown Lofts)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
  } catch (error) {
    console.error('Seed failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    process.exit(0);
  }
}

seed();
