// prompts.ts

export const generateCharacterDescriptionPrompt = `Analyze the following photos and their descriptions to create a single, unified, and simple character description for a children's storybook. Focus on creating a consistent character by combining the key visual features from all images. Mention hair color and style, notable features like glasses or facial hair, and a simple default clothing style. For example, if one photo shows glasses and another shows a red shirt, the description could be "A friendly woman with long blonde hair, glasses, and a red shirt."

Here are the images and descriptions:`;

export const splitStoryIntoPagesPrompt = (storyText: string, characterDescription: string): string => `
    You are a storybook editor. Your task is to take a story and a character description and prepare it for illustration.
    
    Character Description: "${characterDescription}"
    
    Story:
    ---
    ${storyText}
    ---
    
    Break the story into no more than 8 pages. For each page, provide the page text and a detailed, kid-friendly illustration prompt. The prompt MUST include the character using the exact description provided above. The art style should be "a whimsical and colorful digital painting, in the style of a modern children's storybook."
    
    First, provide a short, catchy title for the story (3-5 words).
    
    Then, provide the pages.
    
    Output ONLY a single JSON object with the following structure: { "title": "...", "pages": [{ "pageNumber": int, "text": "...", "imagePrompt": "..." }] }. Do not include any other text or markdown formatting.
    `;
