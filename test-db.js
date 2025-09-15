import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testDb() {
  try {
    console.log('Testing database connection...');
    
    // Test connection
    await prisma.$connect();
    console.log('✅ Database connected successfully');
    
    // Try a simple create
    const testStory = await prisma.story.create({
      data: {
        title: "Test Story",
        originalText: "Test text",
        status: "completed",
        userId: "test_user_123"
      }
    });
    
    console.log('✅ Story created:', testStory);
    
    // Clean up
    await prisma.story.delete({
      where: { id: testStory.id }
    });
    
    console.log('✅ Test completed successfully');
    
  } catch (error) {
    console.error('❌ Database test failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testDb();