from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Airport, Flight, Booking, Passenger, Payment


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'is_staff', 'date_joined']


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password2 = serializers.CharField(write_only=True, label='Confirm Password')

    class Meta:
        model = User
        fields = ['username', 'email', 'first_name', 'last_name', 'password', 'password2']

    def validate(self, data):
        if data['password'] != data['password2']:
            raise serializers.ValidationError({'password': 'Passwords do not match.'})
        if User.objects.filter(email=data['email']).exists():
            raise serializers.ValidationError({'email': 'Email already registered.'})
        return data

    def create(self, validated_data):
        validated_data.pop('password2')
        user = User.objects.create_user(**validated_data)
        return user


class AirportSerializer(serializers.ModelSerializer):
    class Meta:
        model = Airport
        fields = '__all__'


class FlightSerializer(serializers.ModelSerializer):
    origin = AirportSerializer(read_only=True)
    destination = AirportSerializer(read_only=True)
    origin_id = serializers.PrimaryKeyRelatedField(
        queryset=Airport.objects.all(), source='origin', write_only=True
    )
    destination_id = serializers.PrimaryKeyRelatedField(
        queryset=Airport.objects.all(), source='destination', write_only=True
    )
    duration_display = serializers.SerializerMethodField()

    class Meta:
        model = Flight
        fields = [
            'id', 'airline', 'airline_code', 'flight_number',
            'origin', 'destination', 'origin_id', 'destination_id',
            'departure_time', 'arrival_time', 'duration_minutes', 'duration_display',
            'price', 'seats_total', 'seats_available', 'class_type', 'status', 'amenities'
        ]

    def get_duration_display(self, obj):
        hours = obj.duration_minutes // 60
        mins = obj.duration_minutes % 60
        return f"{hours}h {mins}m"


class PassengerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Passenger
        fields = '__all__'


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = '__all__'
        read_only_fields = ['transaction_id', 'paid_at', 'status']


class BookingSerializer(serializers.ModelSerializer):
    flight = FlightSerializer(read_only=True)
    flight_id = serializers.PrimaryKeyRelatedField(
        queryset=Flight.objects.all(), source='flight', write_only=True
    )
    passengers = PassengerSerializer(many=True, read_only=True)
    payment = PaymentSerializer(read_only=True)
    user = UserSerializer(read_only=True)

    class Meta:
        model = Booking
        fields = [
            'id', 'booking_ref', 'user', 'flight', 'flight_id',
            'status', 'total_price', 'num_passengers', 'passengers', 'payment',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['booking_ref', 'user']


class BookingCreateSerializer(serializers.ModelSerializer):
    flight_id = serializers.PrimaryKeyRelatedField(
        queryset=Flight.objects.all(), source='flight'
    )
    passengers_data = serializers.ListField(child=serializers.DictField(), write_only=True)

    class Meta:
        model = Booking
        fields = ['flight_id', 'total_price', 'num_passengers', 'passengers_data']

    def create(self, validated_data):
        passengers_data = validated_data.pop('passengers_data')
        flight = validated_data['flight']
        booking = Booking.objects.create(
            user=self.context['request'].user,
            **validated_data
        )
        for p_data in passengers_data:
            Passenger.objects.create(booking=booking, **p_data)
        # Reduce available seats
        flight.seats_available = max(0, flight.seats_available - booking.num_passengers)
        flight.save()
        return booking
