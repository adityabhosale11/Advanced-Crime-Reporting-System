const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Report = require('./models/Report');

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Report.deleteMany({});
    console.log('Cleared existing data');

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@crimereport.com',
      password: 'admin123',
      role: 'admin',
      phone: '+1234567890',
    });

    // Create test users
    const user1 = await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      phone: '+1234567891',
      credibilityScore: 75,
    });

    const user2 = await User.create({
      name: 'Jane Smith',
      email: 'jane@example.com',
      password: 'password123',
      phone: '+1234567892',
      credibilityScore: 85,
    });

    console.log('Created users');

    // Create sample reports
    const reports = [
      {
        user: user1._id,
        title: 'Vehicle Theft in Downtown Area',
        description: 'My car was stolen from the parking lot on Main Street. It was a blue Honda Civic with license plate ABC-123. The incident occurred around 8 PM yesterday.',
        crimeType: 'Theft',
        detectedCrimeType: 'Theft',
        location: {
          type: 'Point',
          coordinates: [-74.006, 40.7128], // New York coordinates
          address: '123 Main Street, Downtown, NY 10001',
        },
        incidentDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        status: 'Under Review',
        priority: 'High',
        credibilityScore: 75,
        witnesses: 'Security guard saw suspicious person near the parking lot',
      },
      {
        user: user2._id,
        title: 'Assault on Park Avenue',
        description: 'I witnessed an assault near Park Avenue. A person was attacked by two individuals wearing dark clothes. The victim seemed injured and people called for help.',
        crimeType: 'Assault',
        detectedCrimeType: 'Assault',
        location: {
          type: 'Point',
          coordinates: [-73.9712, 40.7614],
          address: 'Park Avenue and 50th Street, NY 10022',
        },
        incidentDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        status: 'Verified',
        priority: 'High',
        credibilityScore: 85,
      },
      {
        user: user1._id,
        title: 'Burglary Attempt at Residential Building',
        description: 'Someone tried to break into my apartment building last night. The front door lock was damaged and there were signs of forced entry. Fortunately, the security alarm scared them away.',
        crimeType: 'Burglary',
        detectedCrimeType: 'Burglary',
        location: {
          type: 'Point',
          coordinates: [-73.9876, 40.7489],
          address: '456 Broadway, NY 10013',
        },
        incidentDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        status: 'Action Taken',
        priority: 'Medium',
        credibilityScore: 70,
        witnesses: 'Neighbor heard loud noises around midnight',
      },
      {
        isAnonymous: true,
        title: 'Drug Activity Near School',
        description: 'There has been suspicious drug-related activity near the elementary school on Washington Street. People have been seen exchanging packages in the alley behind the school.',
        crimeType: 'Drug-Related',
        detectedCrimeType: 'Drug-Related',
        location: {
          type: 'Point',
          coordinates: [-74.0060, 40.7142],
          address: 'Washington Street, NY 10004',
        },
        incidentDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        status: 'Submitted',
        priority: 'High',
        credibilityScore: 60,
      },
      {
        user: user2._id,
        title: 'Vandalism at Community Center',
        description: 'The community center walls were spray-painted with graffiti overnight. Windows were also broken. This is causing distress in the neighborhood.',
        crimeType: 'Vandalism',
        detectedCrimeType: 'Vandalism',
        location: {
          type: 'Point',
          coordinates: [-73.9442, 40.8081],
          address: 'Community Center, 789 Amsterdam Ave, NY 10025',
        },
        incidentDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        status: 'Closed',
        priority: 'Low',
        credibilityScore: 80,
      },
    ];

    await Report.insertMany(reports);
    console.log('Created sample reports');

    console.log('
✅ Database seeded successfully!

Admin Credentials:
Email: admin@crimereport.com
Password: admin123

Test User 1:
Email: john@example.com
Password: password123

Test User 2:
Email: jane@example.com
Password: password123
    ');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
