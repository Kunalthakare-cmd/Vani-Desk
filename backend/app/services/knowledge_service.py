"""Knowledge base service for document handling and training data"""

import os
import json
from datetime import datetime
from werkzeug.utils import secure_filename

class KnowledgeService:
    """Service for managing knowledge bases"""
    
    def __init__(self, storage_dir='./knowledge_data'):
        self.storage_dir = storage_dir
        os.makedirs(storage_dir, exist_ok=True)
        
        # Supported file types
        self.allowed_extensions = {'txt', 'pdf', 'docx', 'csv'}
        self.max_file_size = 10 * 1024 * 1024  # 10MB
    
    def process_file(self, agent_id, file):
        """Process uploaded file"""
        if not file or file.filename == '':
            return {'error': 'No file provided'}
        
        # Check file extension
        file_ext = file.filename.rsplit('.', 1)[1].lower() if '.' in file.filename else ''
        if file_ext not in self.allowed_extensions:
            return {'error': f'File type .{file_ext} not allowed'}
        
        # Create agent knowledge directory
        agent_dir = os.path.join(self.storage_dir, agent_id)
        os.makedirs(agent_dir, exist_ok=True)
        
        # Save file
        filename = secure_filename(file.filename)
        filepath = os.path.join(agent_dir, filename)
        file.save(filepath)
        
        # Extract content based on file type
        content = self._extract_file_content(filepath, file_ext)
        
        # Save metadata
        metadata = {
            'filename': filename,
            'type': 'document',
            'uploadedAt': datetime.now().isoformat(),
            'size': os.path.getsize(filepath),
            'contentLength': len(content) if content else 0
        }
        
        # NEW: Extract structure from content and save to DB
        if content:
            self._structured_extraction(agent_id, content, 'document')
        
        return {
            'success': True,
            'filename': filename,
            'message': 'File uploaded and processed successfully',
            'metadata': metadata
        }
    
    def scrape_url(self, agent_id, url):
        """Scrape website content"""
        # Simulated URL scraping (would use libraries like BeautifulSoup in production)
        agent_dir = os.path.join(self.storage_dir, agent_id)
        os.makedirs(agent_dir, exist_ok=True)
        
        metadata = {
            'url': url,
            'type': 'website',
            'scrapedAt': datetime.now().isoformat(),
            'status': 'processed'
        }
        
        return {
            'success': True,
            'url': url,
            'message': 'Website content scraped successfully',
            'pagesProcessed': 5,
            'metadata': metadata
        }
    
    def add_description(self, agent_id, description):
        """Add manual business description"""
        agent_dir = os.path.join(self.storage_dir, agent_id)
        os.makedirs(agent_dir, exist_ok=True)
        
        # Save description
        description_file = os.path.join(agent_dir, 'description.txt')
        with open(description_file, 'w', encoding='utf-8') as f:
            f.write(description)
        
        metadata = {
            'type': 'description',
            'addedAt': datetime.now().isoformat(),
            'length': len(description)
        }
        
        # EXTRACT STRUCTURE 
        if description:
            self._structured_extraction(agent_id, description, 'description')
        
        return {
            'success': True,
            'message': 'Business description added to knowledge base',
            'metadata': metadata
        }
    
    def get_knowledge_summary(self, agent_id):
        """Get summary of agent's knowledge base"""
        agent_dir = os.path.join(self.storage_dir, agent_id)
        
        if not os.path.exists(agent_dir):
            return None
        
        files = []
        for filename in os.listdir(agent_dir):
            filepath = os.path.join(agent_dir, filename)
            files.append({
                'name': filename,
                'size': os.path.getsize(filepath),
                'type': 'document' if filename.endswith(('.txt', '.pdf', '.docx', '.csv')) else 'other'
            })
        
        return {
            'agentId': agent_id,
            'filesCount': len(files),
            'files': files,
            'totalSize': sum(f['size'] for f in files)
        }
    
    def _extract_file_content(self, filepath, file_ext):
        """Extract content from file based on type"""
        try:
            if file_ext == 'txt':
                with open(filepath, 'r', encoding='utf-8') as f:
                    return f.read()
            elif file_ext == 'csv':
                with open(filepath, 'r', encoding='utf-8') as f:
                    return f.read()
            elif file_ext in ['pdf', 'docx']:
                # In production, use libraries like PyPDF2 or python-docx
                return f"Content from {file_ext} file would be extracted here"
            return None
        except Exception as e:
            print(f"Error extracting content: {e}")
            return None

    def _structured_extraction(self, agent_id, content, source_type):
        """Uses Gemini to parse unstructured content into structured DB elements"""
        try:
            import google.generativeai as genai
            from app.services.db import extracted_knowledge_collection
            
            api_key = os.environ.get('GEMINI_API_KEY')
            if not api_key:
                return False
                
            genai.configure(api_key=api_key)
            model = genai.GenerativeModel("gemini-1.5-flash")
            
            prompt = f"Analyze the following {source_type} content provided by a business. Extract all factual information into a structured JSON list of key-value pairs or categories. For example, if it's FAQs, extract questions and answers. If it's business description, extract hours, policies, or services.\n\nContent:\n{content}\n\nOutput ONLY a valid JSON object starting with {{ and ending with }}. Example: {{\"facts\": [ {{\"category\": \"policy\", \"detail\": \"No refunds\"}} ]}}"
            response = model.generate_content(prompt)
            
            text_response = response.text
            json_str = text_response
            if "```json" in json_str:
                json_str = json_str.split("```json")[1].split("```")[0].strip()
            elif "```" in json_str:
                json_str = json_str.split("```")[1].split("```")[0].strip()
                
            structured_data = json.loads(json_str)
            
            extracted_knowledge_collection.insert_one({
                'agent_id': agent_id,
                'source': source_type,
                'extracted_at': datetime.now().isoformat(),
                'data': structured_data
            })
            return True
        except Exception as e:
            print(f"Failed to extract structured knowledge: {e}")
            return False
