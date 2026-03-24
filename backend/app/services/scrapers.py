import requests
from bs4 import BeautifulSoup
import time
import random
from concurrent.futures import ThreadPoolExecutor, as_completed
import re

class GateOverflowService:
    SUBJECT_PROMOTION = {
        "probability": "Probability", "calculus": "Calculus",
        "linear-algebra": "Linear Algebra", "discrete-mathematics": "Discrete Mathematics",
        "operating-system": "Operating System", "co-and-architecture": "CO & Architecture",
        "digital-logic": "Digital Logic", "algorithms": "Algorithms",
        "data-structures": "Data Structures", "computer-networks": "Computer Networks",
        "theory-of-computation": "Theory of Computation", "compiler-design": "Compiler Design",
        "databases": "Databases",
    }

    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept-Language': 'en-US,en;q=0.9',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
            'Referer': 'https://gateoverflow.in/',
            'Connection': 'keep-alive'
        })

    def _apply_cookies(self, cookie_str):
        if not cookie_str:
            return
        
        cookie_dict = {}
        for item in cookie_str.split(';'):
            if '=' in item:
                key, val = item.split('=', 1)
                cookie_dict[key.strip()] = val.strip()
        
        self.session.cookies.update(cookie_dict)

    def scrape_tag(self, tag, pages=1, cookie_str=None):
        if cookie_str:
            self._apply_cookies(cookie_str)

        base_url = f"https://gateoverflow.in/tag/{tag}"
        all_results = []
        offsets = [i * 30 for i in range(pages)]

        with ThreadPoolExecutor(max_workers=2) as executor:
            futures = [executor.submit(self._fetch_and_parse, base_url, offset) for offset in offsets]
            for future in as_completed(futures):
                res = future.result()
                if res:
                    all_results.extend(res)
        
        return all_results

    def _fetch_and_parse(self, url, offset):
        try:
            time.sleep(random.uniform(0.5, 1.5)) 
            resp = self.session.get(url, params={'start': offset}, timeout=10)
            resp.raise_for_status()
            return self._parse_html(resp.text)
        except Exception as e:
            print(f"Scrape Error at offset {offset}: {e}")
            return []
        
    def _tag_cleaner(self, tags):
        final_tags = []
        redundant_keywords = [
            'goclasses', 'gate', 'one-mark', 'two-marks', 
            'numerical-answers', 'multiple-select', 'easy', 
            'difficult', 'moderate','normal', 'hard',
        ]
        
        for tag in tags:
            tag_lower = tag.lower().strip()
            if tag_lower in self.SUBJECT_PROMOTION:
                continue
            if any(keyword in tag_lower for keyword in redundant_keywords):
                continue
            clean_tag = tag_lower.replace('-', ' ').title()
            
            if clean_tag and clean_tag not in final_tags:
                final_tags.append(clean_tag)
                
        return final_tags
    
    def _get_paper_setand_year(self, tags):
        year_pattern=re.compile(r'(\d{4})')
        mock_pattern=re.compile(r'mock-(\d+)')
        year_tag = next((x for x in tags if any(y in x for y in ['mock', 'set1', 'set2','gatecse'])), None)
        if 'set1' in year_tag:
            paper_set= 'Set 1'
        elif 'set2' in year_tag:
            paper_set= 'Set 2'
        elif 'mock' in year_tag:
            set_no=mock_pattern.search(year_tag).group(1)
            paper_set= f'Mock {set_no}'
        else:
            paper_set= 'Standard'
        year=year_pattern.search(year_tag).group(1)
        return paper_set, year



    def _parse_html(self, html):
        soup = BeautifulSoup(html, 'html.parser')
        items = soup.select('.qa-q-list-item')
        extracted = []

        for item in items:
            title_a = item.select_one('.qa-q-item-title a')
            if not 'question' in title_a.text.lower().strip(): 
                continue
            cat_a = item.select_one('.qa-category-link')
            if not title_a: continue

            subject = "General"
            if cat_a and cat_a.has_attr('href'):
                found_promoted = False
                parts = [p for p in cat_a['href'].split('/') if p and p != '..']
                for part in reversed(parts):
                    if part in self.SUBJECT_PROMOTION:
                        subject = self.SUBJECT_PROMOTION[part]
                        found_promoted = True
                        break
                if not found_promoted and parts:
                    subject = parts[0].replace('-', ' ').title()

            tags = [t.text.lower() for t in item.select('.qa-tag-link')]
            
            paper_set, year = self._get_paper_setand_year(tags)
            marks = "2 Marks" if 'two-marks' in tags else "1 Mark"

            clean_tags = self._tag_cleaner(tags)

            extracted.append({
                "external_id": title_a['href'].split('/')[-1], 
                "title": title_a.text.strip(),
                "url": "https://gateoverflow.in" + title_a['href'].replace('..', ''),
                "subject": subject,
                "metadata_bag": {
                    "marks": marks,
                    "year": year,
                    "set": paper_set,
                    "tags": clean_tags[:] 
                }
            })
        return extracted