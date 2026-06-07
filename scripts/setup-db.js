#!/usr/bin/env node

/**
 * Database Setup Script for BharatAgro
 * This script sets up the database and generates Prisma client
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Starting BharatAgro Database Setup...\n');

// Check if .env file exists
const envPath = path.join(__dirname, '..', '.env');
if (!fs.existsSync(envPath)) {
  console.error('❌ Error: .env file not found!');
  console.log('📝 Please create a .env file with DATABASE_URL and JWT_SECRET');
  process.exit(1);
}

console.log('✅ Found .env file');

// Function to run commands
function runCommand(command, description) {
  console.log(`\n📦 ${description}...`);
  try {
    execSync(command, { stdio: 'inherit', cwd: path.join(__dirname, '..') });
    console.log(`✅ ${description} completed successfully`);
    return true;
  } catch (error) {
    console.error(`❌ ${description} failed:`, error.message);
    return false;
  }
}

// Step 1: Generate Prisma Client
if (!runCommand('npx prisma generate', 'Generating Prisma Client')) {
  console.error('\n❌ Setup failed at Prisma Client generation');
  console.log('\n💡 Make sure you have installed dependencies: npm install');
  process.exit(1);
}

// Step 2: Push database schema
console.log('\n⚠️  Make sure MySQL is running before continuing...');
if (!runCommand('npx prisma db push', 'Pushing database schema')) {
  console.error('\n❌ Setup failed at database push');
  console.log('\n💡 Troubleshooting:');
  console.log('   1. Make sure MySQL is running (XAMPP/WAMP)');
  console.log('   2. Check your DATABASE_URL in .env file');
  console.log('   3. Verify database credentials are correct');
  console.log('\n   Current DATABASE_URL format should be:');
  console.log('   DATABASE_URL="mysql://username:password@localhost:3306/database_name"');
  process.exit(1);
}

console.log('\n✅ Database setup completed successfully!');
console.log('\n🎉 You can now run your application with: npm run dev');
console.log('\n💡 Optional: Run "npx prisma studio" to view your database in a browser\n');
