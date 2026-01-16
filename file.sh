# Analyze bundle size
npm run build -- --analyze

# Enable compression (add to vercel.json)
{
  "functions": {
    "dist/**/*": {
      "maxDuration": 10
    }
  }
}