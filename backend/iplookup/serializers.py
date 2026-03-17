from rest_framework import serializers
from .models import IPQuery

class IPQuerySerializer(serializers.ModelSerializer):
    class Meta:
        model = IPQuery
        fields = [
            'id', 
            'ip', 
            'country', 
            'city', 
            'isp', 
            'latitude', 
            'longitude', 
            'threat_level', 
            'created_at'
        ]
        read_only_fields = [
            'id', 
            'created_at'
        ]
