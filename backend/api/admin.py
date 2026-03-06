from django.contrib import admin
from .models import Airport, Flight, Booking, Passenger, Payment
from django.contrib.auth.models import User


@admin.register(Airport)
class AirportAdmin(admin.ModelAdmin):
    list_display = ['code', 'city', 'name', 'country']
    search_fields = ['code', 'city', 'name']


@admin.register(Flight)
class FlightAdmin(admin.ModelAdmin):
    list_display = ['flight_number', 'airline', 'origin', 'destination', 'departure_time', 'price', 'seats_available', 'status']
    list_filter = ['airline', 'status', 'class_type']
    search_fields = ['flight_number', 'airline']
    list_editable = ['status']


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ['booking_ref', 'user', 'flight', 'status', 'total_price', 'created_at']
    list_filter = ['status']
    search_fields = ['booking_ref', 'user__username']
    list_editable = ['status']


@admin.register(Passenger)
class PassengerAdmin(admin.ModelAdmin):
    list_display = ['first_name', 'last_name', 'booking', 'seat_number']
    search_fields = ['first_name', 'last_name']


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ['transaction_id', 'booking', 'amount', 'payment_method', 'status', 'paid_at']
    list_filter = ['status', 'payment_method']
