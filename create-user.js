import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function createTestUser() {
  try {
    console.log('Creating test user...');
    
    await prisma.$connect();
    
    // Create or find user
    const user = await prisma.user.upsert({
      where: { clerkId: 'user_321a5cAw2ZMEVprXRSfC22puiuO' },
      update: {},
      create: {
        clerkId: 'user_321a5cAw2ZMEVprXRSfC22puiuO',
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User'
      }
    });
    
    console.log('✅ User created/found:', user);
    
    // Now test story creation
    const testStory = await prisma.story.create({
      data: {
        title: "Test Story",
        originalText: "Test text",
        status: "completed",
        userId: user.id  // Use the actual user ID, not clerkId
      }
    });
    
    console.log('✅ Story created:', testStory);
    
    // Clean up
    await prisma.story.delete({
      where: { id: testStory.id }
    });
    
    console.log('✅ Test completed successfully');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestUser();