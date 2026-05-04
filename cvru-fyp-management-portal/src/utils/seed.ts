import React from 'react';
import api from '../services/api';

export const seedDatabase = async () => {
  // Check if we already have users
  try {
    // This is a helper component to seed since I can't run separate scripts easily
    // We can just call an endpoint /api/system/seed
    console.log('Requesting database seed...');
    await api.post('/system/seed');
  } catch (err) {
    console.error('Seed failed or already seeded');
  }
};
