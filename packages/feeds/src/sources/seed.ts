export interface SeedSource {
  name: string;
  url: string;
  homepage: string;
}

export const SEED_SOURCES: SeedSource[] = [
  { name: "OpenAI", url: "https://openai.com/news/rss.xml", homepage: "https://openai.com" },
  { name: "Google DeepMind", url: "https://deepmind.google/blog/rss.xml", homepage: "https://deepmind.google" },
  { name: "Hugging Face", url: "https://huggingface.co/blog/feed.xml", homepage: "https://huggingface.co" },
  { name: "The Decoder", url: "https://the-decoder.com/feed/", homepage: "https://the-decoder.com" },
  { name: "TechCrunch AI", url: "https://techcrunch.com/category/artificial-intelligence/feed/", homepage: "https://techcrunch.com" },
  { name: "The Verge AI", url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", homepage: "https://www.theverge.com" },
  { name: "MIT Technology Review", url: "https://www.technologyreview.com/topic/artificial-intelligence/feed", homepage: "https://www.technologyreview.com" },
  { name: "MarkTechPost", url: "https://www.marktechpost.com/feed/", homepage: "https://www.marktechpost.com" },
  { name: "NVIDIA", url: "https://blogs.nvidia.com/feed/", homepage: "https://blogs.nvidia.com" },
  { name: "Mistral AI", url: "https://mistral.ai/news/rss", homepage: "https://mistral.ai" },
  { name: "Ollama", url: "https://ollama.com/blog/rss.xml", homepage: "https://ollama.com" },
  { name: "arXiv CS.AI", url: "https://rss.arxiv.org/rss/cs.AI", homepage: "https://arxiv.org" },
  { name: "arXiv CS.LG", url: "https://rss.arxiv.org/rss/cs.LG", homepage: "https://arxiv.org" },
  { name: "Simon Willison", url: "https://simonwillison.net/atom/everything/", homepage: "https://simonwillison.net" },
  { name: "The Gradient", url: "https://thegradient.pub/rss/", homepage: "https://thegradient.pub" },
];
