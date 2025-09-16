// Ultra-fast story generation service with minimal AI dependencies
export interface FastStoryPage {
  pageNumber: number;
  text: string;
  imagePrompt: string;
}

export interface FastStoryResult {
  title: string;
  pages: FastStoryPage[];
}

// Pre-defined story templates for instant generation
const STORY_TEMPLATES = [
  {
    theme: "adventure",
    title: "The Great Adventure",
    pages: [
      { pageNumber: 1, text: "Once upon a time, a brave child set out on an amazing adventure.", imagePrompt: "A child with a backpack ready for adventure" },
      { pageNumber: 2, text: "They discovered a magical forest full of wonders and mysteries.", imagePrompt: "A magical forest with glowing trees" },
      { pageNumber: 3, text: "Along the way, they made new friends and learned important lessons.", imagePrompt: "The child making friends with forest creatures" },
      { pageNumber: 4, text: "With courage and kindness, they overcame every challenge.", imagePrompt: "The child solving problems with creativity" },
      { pageNumber: 5, text: "And they returned home as a true hero, ready for the next adventure.", imagePrompt: "The child returning home happily" }
    ]
  },
  {
    theme: "friendship",
    title: "The Power of Friendship",
    pages: [
      { pageNumber: 1, text: "In a colorful neighborhood lived a child who loved making friends.", imagePrompt: "A child playing in a vibrant neighborhood" },
      { pageNumber: 2, text: "They met someone new who seemed different and shy.", imagePrompt: "Two children meeting for the first time" },
      { pageNumber: 3, text: "Through games and laughter, they discovered they had so much in common.", imagePrompt: "Children playing together happily" },
      { pageNumber: 4, text: "Together they were stronger and could accomplish anything.", imagePrompt: "Friends working together on a project" },
      { pageNumber: 5, text: "Their friendship became the most treasured gift of all.", imagePrompt: "Happy friends celebrating their bond" }
    ]
  },
  {
    theme: "magic",
    title: "The Magical Discovery",
    pages: [
      { pageNumber: 1, text: "A curious child found something extraordinary in their backyard.", imagePrompt: "A child discovering something magical in the garden" },
      { pageNumber: 2, text: "It was a shimmering object that sparkled with ancient magic.", imagePrompt: "A magical glowing object" },
      { pageNumber: 3, text: "When they touched it, amazing things began to happen around them.", imagePrompt: "Magic swirling around the excited child" },
      { pageNumber: 4, text: "They learned to use this gift to help others and spread joy.", imagePrompt: "The child using magic to help friends" },
      { pageNumber: 5, text: "The real magic was the happiness they brought to everyone.", imagePrompt: "Everyone celebrating together with magical sparkles" }
    ]
  }
];

export function generateFastStory(plot: string, characterDescription: string): FastStoryResult {
  // Simple keyword matching to choose appropriate template
  const plotLower = plot.toLowerCase();

  let selectedTemplate = STORY_TEMPLATES[0]; // Default to adventure

  if (plotLower.includes('friend')) {
    selectedTemplate = STORY_TEMPLATES[1];
  } else if (plotLower.includes('magic') || plotLower.includes('wizard') || plotLower.includes('spell')) {
    selectedTemplate = STORY_TEMPLATES[2];
  }

  // Customize the story slightly based on character description
  const customizedTitle = selectedTemplate.title.replace('child', characterDescription.includes('brave') ? 'brave hero' : 'young adventurer');

  return {
    title: customizedTitle,
    pages: selectedTemplate.pages.map(page => ({
      ...page,
      text: page.text.replace('child', 'our hero').replace('a child', 'our brave hero')
    }))
  };
}