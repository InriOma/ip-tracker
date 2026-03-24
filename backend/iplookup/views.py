from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import IPQuery
from .serializers import IPQuerySerializer
from .services import fetch_ip_info
import re

def is_valid_ip(ip):
    # IPv4 regex
    pattern = re.compile(r"^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$")
    return pattern.match(ip)

class IPQueryListCreateView(APIView):
    """
    GET: List all history.
    POST: Consult IP, save result.
    """
    
    def get(self, request):
        queries = IPQuery.objects.all().order_by('-created_at')
        serializer = IPQuerySerializer(queries, many=True)
        return Response(serializer.data)

    def post(self, request):
        ip_address = request.data.get('ip')
        save_to_db = request.data.get('save', False)
        
        if not ip_address:
            return Response({"error": "IP address is required"}, status=status.HTTP_400_BAD_REQUEST)

        if not is_valid_ip(ip_address):
             return Response({"error": "Invalid IP address format"}, status=status.HTTP_400_BAD_REQUEST)

        # 1. Avoid duplicates
        existing_query = IPQuery.objects.filter(ip=ip_address).first()
        if existing_query:
            serializer = IPQuerySerializer(existing_query)
            return Response(
                {
                    "data": serializer.data,
                    "message": "IP already exists in database",
                    "exists": True
                }, 
                status=status.HTTP_200_OK
            )

        try:
            # 2. Consult IPAPI via service
            ip_info = fetch_ip_info(ip_address)
            
            # Handle cases where IPAPI doesn't return key data (e.g. for reserved IPs)
            if not ip_info.get('ip'):
                 return Response({"error": "IPAPI no devolvió datos válidos para esta IP."}, status=status.HTTP_404_NOT_FOUND)

            # 3. Save to DB conditionally
            if save_to_db:
                serializer = IPQuerySerializer(data=ip_info)
                if serializer.is_valid():
                    serializer.save()
                    return Response({
                        "data": serializer.data,
                        "exists": False,
                        "saved": True
                    }, status=status.HTTP_201_CREATED)
                else:
                    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            else:
                import time
                ip_info['id'] = -int(time.time() * 1000)  # Fake negative ID to avoid collision
                return Response({
                    "data": ip_info,
                    "exists": False,
                    "saved": False
                }, status=status.HTTP_200_OK)

        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class IPQueryDeleteView(generics.DestroyAPIView):
    queryset = IPQuery.objects.all()
    serializer_class = IPQuerySerializer
    lookup_field = 'id'
