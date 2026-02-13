import random
import time
from typing import List, Dict, Any

class AIService:
    def generate_content(self, module_title: str, content_type: str, difficulty: str = "medium", count: int = 1) -> List[Dict[str, Any]]:
        """
        Mock AI generation service.
        In a real app, this would call OpenAI or Anthropic APIs.
        """
        # Simulate API latency
        time.sleep(1.5)
        
        drafts = []
        
        for i in range(count):
            if content_type == 'articles':
                drafts.append(self._generate_article(module_title, i))
            elif content_type == 'problems':
                drafts.append(self._generate_problem(module_title, difficulty, i))
            elif content_type == 'interview':
                drafts.append(self._generate_interview_question(module_title, i))
            elif content_type == 'videos':
                drafts.append(self._generate_video(module_title, i))
                
        return drafts

    def _generate_article(self, topic: str, index: int) -> Dict[str, Any]:
        return {
            "title": f"Understanding {topic} - Part {index + 1}",
            "content": f"""# Introduction to {topic}

This is an AI-generated draft article about **{topic}**. 

## Key Concepts
- Concept 1 related to {topic}
- Concept 2 related to {topic}

## Summary
This gives a high-level overview. You can edit this markdown content to add more specific details, code examples, or diagrams.

```python
# Example code snippet for {topic}
def demo():
    print("Hello {topic}")
```
""",
            "is_published": False
        }

    def _generate_problem(self, topic: str, difficulty: str, index: int) -> Dict[str, Any]:
        return {
            "title": f"Practice: {topic} Challenge {index + 1}",
            "description": f"Solve this {difficulty} problem related to {topic}. Write a function that optimizes the given input.",
            "difficulty": difficulty,
            "link": "https://leetcode.com/problem/placeholder",
            "is_active": True
        }

    def _generate_interview_question(self, topic: str, index: int) -> Dict[str, Any]:
        return {
            "question": f"Explain the core principles of {topic} and how it differs from related concepts.",
            "answer": f"**{topic}** is fundamental because... \n\nKey points:\n1. Point A\n2. Point B\n\nIt differs because...",
            "is_active": True
        }

    def _generate_video(self, topic: str, index: int) -> Dict[str, Any]:
        return {
            "title": f"{topic} Deep Dive Tutorial {index + 1}",
            "youtube_url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ" 
        }

ai_service = AIService()
