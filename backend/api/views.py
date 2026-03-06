from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth.models import User
from django.utils import timezone
from django.db.models import Q
import uuid

from .models import Airport, Flight, Booking, Passenger, Payment
from .serializers import (
    UserSerializer, RegisterSerializer, AirportSerializer,
    FlightSerializer, BookingSerializer, BookingCreateSerializer,
    PassengerSerializer, PaymentSerializer
)


# ─────────────────────────────────────────
# AUTH VIEWS
# ─────────────────────────────────────────

class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            refresh = RefreshToken.for_user(user)
            return Response({
                'user': UserSerializer(user).data,
                'tokens': {
                    'access': str(refresh.access_token),
                    'refresh': str(refresh),
                }
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        username = request.data.get('username', '').strip()
        password = request.data.get('password', '')

        # Allow login with email
        if '@' in username:
            try:
                user_obj = User.objects.get(email=username)
                username = user_obj.username
            except User.DoesNotExist:
                return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

        from django.contrib.auth import authenticate
        user = authenticate(username=username, password=password)
        if not user:
            return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            }
        })


class LogoutView(APIView):
    def post(self, request):
        try:
            refresh_token = request.data.get('refresh')
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response({'message': 'Logged out successfully.'})
        except Exception:
            return Response({'error': 'Invalid token'}, status=status.HTTP_400_BAD_REQUEST)


class MeView(APIView):
    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class PasswordResetView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        email = request.data.get('email', '')
        if User.objects.filter(email=email).exists():
            # In production, send a real email. Here we simulate success.
            return Response({'message': 'Password reset link sent to your email.'})
        return Response({'error': 'No account with this email.'}, status=status.HTTP_404_NOT_FOUND)


# ─────────────────────────────────────────
# AIRPORT VIEWS
# ─────────────────────────────────────────

class AirportListView(generics.ListAPIView):
    queryset = Airport.objects.all()
    serializer_class = AirportSerializer
    permission_classes = [permissions.AllowAny]
    search_fields = ['city', 'code', 'name']


# ─────────────────────────────────────────
# FLIGHT VIEWS
# ─────────────────────────────────────────

class FlightSearchView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        origin_code = request.query_params.get('from', '')
        dest_code = request.query_params.get('to', '')
        date = request.query_params.get('date', '')
        passengers = int(request.query_params.get('passengers', 1))
        class_type = request.query_params.get('class', 'economy')

        if not origin_code or not dest_code or not date:
            return Response({'error': 'from, to, and date are required.'}, status=status.HTTP_400_BAD_REQUEST)

        flights = Flight.objects.filter(
            origin__code__iexact=origin_code,
            destination__code__iexact=dest_code,
            departure_time__date=date,
            seats_available__gte=passengers,
            status__in=['scheduled', 'delayed'],
        ).select_related('origin', 'destination')

        if class_type:
            flights = flights.filter(class_type=class_type)

        serializer = FlightSerializer(flights, many=True)
        return Response({
            'count': flights.count(),
            'results': serializer.data
        })


class FlightDetailView(generics.RetrieveAPIView):
    queryset = Flight.objects.all()
    serializer_class = FlightSerializer
    permission_classes = [permissions.AllowAny]


class FlightListCreateView(generics.ListCreateAPIView):
    """Admin: list all flights or create new one"""
    queryset = Flight.objects.all().select_related('origin', 'destination')
    serializer_class = FlightSerializer
    permission_classes = [permissions.IsAdminUser]

    def perform_create(self, serializer):
        serializer.save()


class FlightUpdateDeleteView(generics.RetrieveUpdateDestroyAPIView):
    """Admin: update or delete a flight"""
    queryset = Flight.objects.all()
    serializer_class = FlightSerializer
    permission_classes = [permissions.IsAdminUser]


# ─────────────────────────────────────────
# BOOKING VIEWS
# ─────────────────────────────────────────

class BookingListCreateView(APIView):
    def get(self, request):
        bookings = Booking.objects.filter(user=request.user).select_related('flight')
        serializer = BookingSerializer(bookings, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = BookingCreateSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            booking = serializer.save()
            return Response(BookingSerializer(booking).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class BookingDetailView(APIView):
    def get_object(self, pk, user):
        try:
            return Booking.objects.select_related('flight', 'user').get(pk=pk, user=user)
        except Booking.DoesNotExist:
            return None

    def get(self, request, pk):
        booking = self.get_object(pk, request.user)
        if not booking:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        return Response(BookingSerializer(booking).data)

    def delete(self, request, pk):
        booking = self.get_object(pk, request.user)
        if not booking:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        if booking.status == 'cancelled':
            return Response({'error': 'Booking already cancelled.'}, status=status.HTTP_400_BAD_REQUEST)
        # Restore seats
        flight = booking.flight
        flight.seats_available = min(flight.seats_total, flight.seats_available + booking.num_passengers)
        flight.save()
        booking.status = 'cancelled'
        booking.save()
        # Refund payment if paid
        if hasattr(booking, 'payment') and booking.payment.status == 'success':
            booking.payment.status = 'refunded'
            booking.payment.save()
        return Response({'message': 'Booking cancelled successfully.'})


# ─────────────────────────────────────────
# PAYMENT VIEWS
# ─────────────────────────────────────────

class PaymentView(APIView):
    def post(self, request):
        booking_id = request.data.get('booking_id')
        payment_method = request.data.get('payment_method', 'card')
        card_last_four = request.data.get('card_last_four', '0000')

        try:
            booking = Booking.objects.get(pk=booking_id, user=request.user)
        except Booking.DoesNotExist:
            return Response({'error': 'Booking not found.'}, status=status.HTTP_404_NOT_FOUND)

        if booking.status == 'confirmed':
            return Response({'error': 'Booking already paid.'}, status=status.HTTP_400_BAD_REQUEST)

        # Mock payment processing (always succeeds)
        transaction_id = f"TXN{uuid.uuid4().hex[:12].upper()}"
        payment, _ = Payment.objects.get_or_create(booking=booking)
        payment.amount = booking.total_price
        payment.payment_method = payment_method
        payment.status = 'success'
        payment.transaction_id = transaction_id
        payment.card_last_four = card_last_four
        payment.paid_at = timezone.now()
        payment.save()

        booking.status = 'confirmed'
        booking.save()

        return Response({
            'message': 'Payment successful!',
            'transaction_id': transaction_id,
            'booking': BookingSerializer(booking).data,
        })


# ─────────────────────────────────────────
# ADMIN VIEWS
# ─────────────────────────────────────────

class AdminBookingListView(generics.ListAPIView):
    queryset = Booking.objects.all().select_related('user', 'flight')
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAdminUser]


class AdminUserListView(generics.ListAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAdminUser]


class AdminBookingUpdateView(generics.UpdateAPIView):
    queryset = Booking.objects.all()
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAdminUser]
