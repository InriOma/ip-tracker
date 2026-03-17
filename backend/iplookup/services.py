import requests

def fetch_ip_info(ip):
    """
    Fetch IP information from ipapi.co and transform to required 7 fields.
    """
    url = f"https://ipapi.co/{ip}/json/"
    
    try:
        # Using a custom User-Agent as some APIs block default requests User-Agents
        headers = {'User-Agent': 'django-ip-tracker'}
        response = requests.get(url, headers=headers)
        response.raise_for_status()
        data = response.json()
        
        # Check if ipapi returned an error (e.g. for invalid IP)
        if data.get('error'):
            raise Exception(data.get('reason', 'Unknown error from IPAPI'))

        # Transform to required fields
        return {
            "ip": data.get("ip"),
            "country": data.get("country_name", "Unknown"),
            "city": data.get("city", "Unknown"),
            "isp": data.get("org", "Unknown"),
            "latitude": data.get("latitude"),
            "longitude": data.get("longitude"),
            "threat_level": "unknown"
        }
    except requests.exceptions.RequestException as e:
        raise Exception(f"Failed to fetch IP info: {str(e)}")
