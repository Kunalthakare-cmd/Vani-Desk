"""Voice models and data classes"""

from dataclasses import dataclass

@dataclass
class Voice:
    id: str
    name: str
    gender: str
    language: str
    accent: str
    audio_url: str
    sample_rate: int = 24000
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'gender': self.gender,
            'language': self.language,
            'accent': self.accent,
            'audioUrl': self.audio_url,
            'sampleRate': self.sample_rate
        }

@dataclass
class Agent:
    id: str
    name: str
    type: str  # 'personal' or 'business'
    personality: str
    voice: str
    language: str
    prompt: str
    business_category: str = None
    service_type: str = None
    status: str = 'pending'
    created_at: str = None
    updated_at: str = None
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'type': self.type,
            'personality': self.personality,
            'voice': self.voice,
            'language': self.language,
            'prompt': self.prompt,
            'businessCategory': self.business_category,
            'serviceType': self.service_type,
            'status': self.status,
            'createdAt': self.created_at,
            'updatedAt': self.updated_at
        }
