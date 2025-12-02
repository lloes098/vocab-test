# Word Memorizer

A beautiful, interactive word memorization website to help you learn vocabulary words.

## Features

- 📚 Three chapter groups (1-10, 11-20, 21-30)
- 🎯 Multiple choice quiz format
- 📊 Progress tracking with score and accuracy
- ✨ Modern, responsive UI
- 🔄 Shuffled words and options for variety
- 📖 Review mode for incorrect words
- 📝 Review incorrect words after completing quiz

## How to Use

1. Open `index.html` in your web browser
2. Add your words to `data.js` in the following format:

```javascript
{
    word: "the word to memorize",
    definition: "the correct definition",
    synonyms: ["synonym1", "synonym2", "synonym3"]
}
```

3. Select a chapter to begin
4. Click on the correct definition for each word
5. Track your progress with the stats at the top

## Data Format

Each word should be an object with:
- `word`: The word you want to memorize (string)
- `definition`: The correct definition (string)

The quiz will automatically generate multiple choice options using definitions from other words as distractors.

## Example

```javascript
{
    word: "ephemeral",
    definition: "lasting for a very short time"
}
```

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions.

Quick options:
- **GitHub Pages**: Free, reliable, supports custom domains
- **Netlify**: Easiest, drag-and-drop deployment
- **Vercel**: Fast deployment, great performance

Enjoy learning! 🚀

# vocab-test
