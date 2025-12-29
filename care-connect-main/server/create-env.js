// Helper script to create .env file
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envContent = `PORT=3000
MONGODB_URI=mongodb+srv://vinaykumarcs24:1234@vinay.sgi7jw4.mongodb.net/care-connect?retryWrites=true&w=majority
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
FRONTEND_URL=http://localhost:8080
`;

const envPath = path.join(__dirname, '.env');

try {
  if (fs.existsSync(envPath)) {
    console.log('⚠️  .env file already exists. Skipping creation.');
    console.log('If you want to update it, please edit server/.env manually.');
  } else {
    fs.writeFileSync(envPath, envContent);
    console.log('✅ Created server/.env file successfully!');
  }
} catch (error) {
  console.error('❌ Error creating .env file:', error.message);
  console.log('\nPlease create server/.env manually with this content:');
  console.log(envContent);
}

