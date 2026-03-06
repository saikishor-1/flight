from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    # Auth
    path('auth/register/', views.RegisterView.as_view(), name='register'),
    path('auth/login/', views.LoginView.as_view(), name='login'),
    path('auth/logout/', views.LogoutView.as_view(), name='logout'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/me/', views.MeView.as_view(), name='me'),
    path('auth/password-reset/', views.PasswordResetView.as_view(), name='password_reset'),

    # Airports
    path('airports/', views.AirportListView.as_view(), name='airports'),

    # Flights
    path('flights/search/', views.FlightSearchView.as_view(), name='flight_search'),
    path('flights/<int:pk>/', views.FlightDetailView.as_view(), name='flight_detail'),

    # Bookings
    path('bookings/', views.BookingListCreateView.as_view(), name='bookings'),
    path('bookings/<int:pk>/', views.BookingDetailView.as_view(), name='booking_detail'),

    # Payments
    path('payments/', views.PaymentView.as_view(), name='payment'),

    # Admin
    path('admin/flights/', views.FlightListCreateView.as_view(), name='admin_flights'),
    path('admin/flights/<int:pk>/', views.FlightUpdateDeleteView.as_view(), name='admin_flight_detail'),
    path('admin/bookings/', views.AdminBookingListView.as_view(), name='admin_bookings'),
    path('admin/bookings/<int:pk>/', views.AdminBookingUpdateView.as_view(), name='admin_booking_update'),
    path('admin/users/', views.AdminUserListView.as_view(), name='admin_users'),
]
