from django.urls import path
from .views import IPQueryListCreateView, IPQueryDeleteView

urlpatterns = [
    path('ips/', IPQueryListCreateView.as_view(), name='ip-list-create'),
    path('ips/<int:id>/', IPQueryDeleteView.as_view(), name='ip-delete'),
]
