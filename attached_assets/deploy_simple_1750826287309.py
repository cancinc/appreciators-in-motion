#!/usr/bin/env python3
"""
Simple deployment script - serves the web interface without database
Lightweight option for basic search and download functionality
"""

from flask import Flask, render_template, jsonify, request, send_file
import os
import json
import threading
from datetime import datetime

# Import scraper functionality directly to avoid global variable issues
import requests
import base64
from bs4 import BeautifulSoup
import time

app = Flask(__name__, static_folder='static')

# Global download status tracking
download_status = {
    'active': False,
    'progress_percent': 0,
    'current_file': 0,
    'completed': 0,
    'failed': 0,
    'total_files': 0,
    'status': 'Ready',
    'started_at': None,
    'completed_at': None
}

# Configuration
IPFS_BASE_URL = "https://bafybeickwlr4ehokq2nfdbqhhknzwg6kjbyjgfgkq373a3x2fmnqo5l5du.ipfs.nftstorage.link"
REQUEST_TIMEOUT = 30

current_scraper = None
download_thread = None

@app.route('/')
def index():
    """Simple gallery interface"""
    return render_template('simple_dashboard.html')

@app.route('/api/status')
def get_status():
    """Get basic file count status"""
    gif_count = 0
    png_count = 0
    
    if os.path.exists('downloaded_gifs'):
        gif_count = len([f for f in os.listdir('downloaded_gifs') if f.endswith('.gif')])
    
    if os.path.exists('downloaded_pngs'):
        png_count = len([f for f in os.listdir('downloaded_pngs') if f.endswith('.png')])
    
    return jsonify({
        'total_files': gif_count,
        'gif_files': gif_count,
        'png_files': png_count,
        'progress_percent': 0,
        'status': 'Simple mode - no database tracking'
    })

@app.route('/api/gallery/files')
def get_gallery_files():
    """Get list of available GIF files for gallery display"""
    files = []
    
    if os.path.exists('downloaded_gifs'):
        for filename in os.listdir('downloaded_gifs'):
            if filename.endswith('.gif'):
                file_num = filename[:-4]
                if file_num.isdigit():
                    try:
                        stat = os.stat(f'downloaded_gifs/{filename}')
                        files.append({
                            'file_number': int(file_num),
                            'filename': filename,
                            'size_bytes': stat.st_size,
                            'size_kb': round(stat.st_size / 1024, 1),
                            'download_timestamp': datetime.fromtimestamp(stat.st_mtime).isoformat()
                        })
                    except Exception:
                        continue
    
    # Sort by file number
    files.sort(key=lambda x: x['file_number'])
    return jsonify(files)

@app.route('/api/custom-batch/start', methods=['POST'])
def start_download():
    """Download functionality completely disabled"""
    return jsonify({'error': 'Download functionality moved to scraper app on port 5001'}), 503
    
    if download_status['active']:
        return jsonify({'error': 'Download already in progress'}), 400
    
    data = request.get_json()
    start_num = data.get('start')
    end_num = data.get('end')
    
    if not start_num or not end_num:
        return jsonify({'error': 'Start and end numbers are required'}), 400
    
    if start_num < 1 or end_num > 6666 or start_num > end_num:
        return jsonify({'error': 'Invalid range. Numbers must be between 1-6666 and start <= end'}), 400
    
    # Create file range
    file_numbers = list(range(start_num, end_num + 1))
    
    def download_single_file(file_num):
        """Download GIF and PNG for a single file number"""
        url = f"{IPFS_BASE_URL}/{file_num}.html"
        gif_path = f'downloaded_gifs/{file_num}.gif'
        png_path = f'downloaded_pngs/{file_num}.png'
        
        try:
            response = requests.get(url, timeout=REQUEST_TIMEOUT)
            
            if response.status_code != 200:
                return False
            
            # Extract images
            soup = BeautifulSoup(response.content, 'html.parser')
            img_tags = soup.find_all('img')
            
            gif_data = None
            png_data = None
            
            for img in img_tags:
                src = img.get('src', '')
                if isinstance(src, str):
                    if 'data:image/gif;base64,' in src:
                        gif_data = src.split('data:image/gif;base64,')[1]
                    elif 'data:image/png;base64,' in src:
                        png_data = src.split('data:image/png;base64,')[1]
            
            success = False
            
            # Save GIF if found
            if gif_data and not os.path.exists(gif_path):
                try:
                    with open(gif_path, 'wb') as f:
                        f.write(base64.b64decode(gif_data))
                    success = True
                except Exception:
                    pass
            
            # Save PNG if found
            if png_data and not os.path.exists(png_path):
                try:
                    with open(png_path, 'wb') as f:
                        f.write(base64.b64decode(png_data))
                    success = True
                except Exception:
                    pass
            
            return success or os.path.exists(gif_path) or os.path.exists(png_path)
                
        except Exception:
            return False

    # Start download in background
    def run_download():
        global download_status
        
        download_status.update({
            'active': True,
            'progress_percent': 0,
            'current_file': start_num,
            'completed': 0,
            'failed': 0,
            'total_files': len(file_numbers),
            'status': f'Downloading files {start_num}-{end_num}',
            'started_at': datetime.now().isoformat(),
            'completed_at': None
        })
        
        try:
            # Download files with progress tracking
            for i, file_num in enumerate(file_numbers):
                if not download_status['active']:  # Check for stop signal
                    break
                    
                download_status['current_file'] = file_num
                download_status['progress_percent'] = int((i / len(file_numbers)) * 100)
                
                success = download_single_file(file_num)
                if success:
                    download_status['completed'] += 1
                else:
                    download_status['failed'] += 1
            
            # Mark as complete
            download_status.update({
                'active': False,
                'progress_percent': 100,
                'status': f'Completed: {download_status["completed"]} downloaded, {download_status["failed"]} failed',
                'completed_at': datetime.now().isoformat()
            })
            
        except Exception as e:
            download_status.update({
                'active': False,
                'status': f'Error: {str(e)}',
                'completed_at': datetime.now().isoformat()
            })
    
    download_thread = threading.Thread(target=run_download, daemon=True)
    download_thread.start()
    
    return jsonify({'message': f'Started downloading files {start_num}-{end_num}'})

@app.route('/api/custom-batch/stop', methods=['POST'])
def stop_download():
    """Stop current download"""
    global download_status
    
    if download_status['active']:
        download_status['active'] = False
        download_status['status'] = 'Stopped by user'
        download_status['completed_at'] = datetime.now().isoformat()
        return jsonify({'message': 'Download stopped'})
    else:
        return jsonify({'message': 'No download in progress'})

@app.route('/api/custom-batch/status')
def get_download_status():
    """Get current download status"""
    # Always return clean inactive state to stop loops
    clean_status = {
        'active': False,
        'progress_percent': 0,
        'current_file': 0,
        'completed': 0,
        'failed': 0,
        'total_files': 0,
        'status': 'Ready',
        'started_at': None,
        'completed_at': None
    }
    return jsonify(clean_status)

@app.route('/api/gif/<int:file_number>')
def get_gif_info(file_number):
    """Get information about a specific GIF file"""
    gif_path = f'downloaded_gifs/{file_number}.gif'
    png_path = f'downloaded_pngs/{file_number}.png'
    
    if not os.path.exists(gif_path):
        return jsonify({'error': 'GIF file not found'}), 404
    
    try:
        stat = os.stat(gif_path)
        size_bytes = stat.st_size
        size_kb = round(size_bytes / 1024, 1)
        size_mb = round(size_bytes / (1024 * 1024), 2)
        timestamp = datetime.fromtimestamp(stat.st_mtime)
        
        return jsonify({
            'file_number': file_number,
            'filename': f'{file_number}.gif',
            'size_bytes': size_bytes,
            'size_kb': size_kb,
            'size_mb': size_mb,
            'download_timestamp': timestamp.isoformat(),
            'local_path': gif_path,
            'has_png': os.path.exists(png_path)
        })
        
    except Exception as e:
        return jsonify({'error': f'Failed to get file info: {str(e)}'}), 500

@app.route('/downloaded_gifs/<filename>')
def serve_gif(filename):
    """Serve GIF files"""
    try:
        return send_file(f'downloaded_gifs/{filename}')
    except FileNotFoundError:
        return jsonify({'error': 'File not found'}), 404

@app.route('/downloaded_pngs/<filename>')
def serve_png(filename):
    """Serve PNG files"""
    try:
        return send_file(f'downloaded_pngs/{filename}')
    except FileNotFoundError:
        return jsonify({'error': 'File not found'}), 404

if __name__ == '__main__':
    print("=" * 60)
    print("AppreciateMotion - Simple Deployment")
    print("=" * 60)
    print("Features:")
    print("  ✓ Web interface for search and download")
    print("  ✓ No database required")
    print("  ✓ Lightweight and fast")
    print("  ✓ Direct file system access")
    print()
    print("Starting web server...")
    
    # Create output directories
    os.makedirs('downloaded_gifs', exist_ok=True)
    os.makedirs('downloaded_pngs', exist_ok=True)
    os.makedirs('static', exist_ok=True)
    
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=False, threaded=True)