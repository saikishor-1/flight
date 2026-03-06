from django.core.management.base import BaseCommand
from django.utils import timezone
from api.models import Airport, Flight
from datetime import timedelta
import random


AIRPORTS = [
    {"code": "DEL", "name": "Indira Gandhi International Airport", "city": "Delhi", "country": "India"},
    {"code": "BOM", "name": "Chhatrapati Shivaji Maharaj International Airport", "city": "Mumbai", "country": "India"},
    {"code": "BLR", "name": "Kempegowda International Airport", "city": "Bengaluru", "country": "India"},
    {"code": "MAA", "name": "Chennai International Airport", "city": "Chennai", "country": "India"},
    {"code": "CCU", "name": "Netaji Subhas Chandra Bose International Airport", "city": "Kolkata", "country": "India"},
    {"code": "HYD", "name": "Rajiv Gandhi International Airport", "city": "Hyderabad", "country": "India"},
    {"code": "PNQ", "name": "Pune Airport", "city": "Pune", "country": "India"},
    {"code": "GOI", "name": "Goa International Airport", "city": "Goa", "country": "India"},
    {"code": "JAI", "name": "Jaipur International Airport", "city": "Jaipur", "country": "India"},
    {"code": "AMD", "name": "Sardar Vallabhbhai Patel International Airport", "city": "Ahmedabad", "country": "India"},
    {"code": "COK", "name": "Cochin International Airport", "city": "Kochi", "country": "India"},
    {"code": "LKO", "name": "Chaudhary Charan Singh International Airport", "city": "Lucknow", "country": "India"},
    {"code": "ATQ", "name": "Sri Guru Ram Dass Jee International Airport", "city": "Amritsar", "country": "India"},
    {"code": "VNS", "name": "Lal Bahadur Shastri International Airport", "city": "Varanasi", "country": "India"},
    {"code": "GAU", "name": "Lokpriya Gopinath Bordoloi International Airport", "city": "Guwahati", "country": "India"},
    {"code": "IXC", "name": "Chandigarh International Airport", "city": "Chandigarh", "country": "India"},
    {"code": "NAG", "name": "Dr. Babasaheb Ambedkar International Airport", "city": "Nagpur", "country": "India"},
    {"code": "SXR", "name": "Sheikh ul-Alam International Airport", "city": "Srinagar", "country": "India"},
    {"code": "IXB", "name": "Bagdogra Airport", "city": "Siliguri", "country": "India"},
    {"code": "TRV", "name": "Thiruvananthapuram International Airport", "city": "Thiruvananthapuram", "country": "India"},
]

AIRLINES = [
    {"name": "IndiGo", "code": "6E"},
    {"name": "Air India", "code": "AI"},
    {"name": "Vistara", "code": "UK"},
    {"name": "SpiceJet", "code": "SG"},
    {"name": "Go First", "code": "G8"},
    {"name": "AirAsia India", "code": "I5"},
]

ROUTES = [
    ("DEL", "BOM"), ("BOM", "DEL"), ("DEL", "BLR"), ("BLR", "DEL"),
    ("DEL", "MAA"), ("MAA", "DEL"), ("BOM", "BLR"), ("BLR", "BOM"),
    ("DEL", "HYD"), ("HYD", "DEL"), ("BOM", "GOI"), ("GOI", "BOM"),
    ("DEL", "JAI"), ("JAI", "DEL"), ("BLR", "MAA"), ("MAA", "BLR"),
    ("BOM", "CCU"), ("CCU", "BOM"), ("DEL", "COK"), ("COK", "DEL"),
]

DURATIONS = {
    ("DEL", "BOM"): 130, ("BOM", "DEL"): 135,
    ("DEL", "BLR"): 165, ("BLR", "DEL"): 160,
    ("DEL", "MAA"): 175, ("MAA", "DEL"): 180,
    ("BOM", "BLR"): 80, ("BLR", "BOM"): 85,
    ("DEL", "HYD"): 150, ("HYD", "DEL"): 155,
    ("BOM", "GOI"): 60, ("GOI", "BOM"): 65,
    ("DEL", "JAI"): 75, ("JAI", "DEL"): 70,
    ("BLR", "MAA"): 60, ("MAA", "BLR"): 65,
    ("BOM", "CCU"): 155, ("CCU", "BOM"): 160,
    ("DEL", "COK"): 185, ("COK", "DEL"): 190,
}


class Command(BaseCommand):
    help = 'Seed database with airports and sample flights'

    def handle(self, *args, **kwargs):
        self.stdout.write('Creating airports...')
        airport_objs = {}
        for a in AIRPORTS:
            obj, created = Airport.objects.get_or_create(code=a['code'], defaults=a)
            airport_objs[a['code']] = obj
            if created:
                self.stdout.write(f"  Created {a['city']} ({a['code']})")

        self.stdout.write('Creating flights...')
        now = timezone.now()
        count = 0

        for day_offset in range(0, 30):  # Next 30 days
            base_date = now + timedelta(days=day_offset)
            for route in ROUTES:
                origin_code, dest_code = route
                airline = random.choice(AIRLINES)
                duration = DURATIONS.get(route, 120)

                for hour in [6, 9, 13, 17, 20]:  # 5 flights per route per day
                    dep_hour = hour + random.randint(0, 1)
                    dep_time = base_date.replace(hour=dep_hour, minute=random.choice([0, 15, 30, 45]), second=0, microsecond=0)
                    arr_time = dep_time + timedelta(minutes=duration)

                    base_price = random.randint(2500, 12000)
                    airline_obj = random.choice(AIRLINES)
                    fn = f"{airline_obj['code']}{random.randint(100, 999)}"

                    Flight.objects.get_or_create(
                        flight_number=fn,
                        departure_time=dep_time,
                        defaults={
                            'airline': airline_obj['name'],
                            'airline_code': airline_obj['code'],
                            'origin': airport_objs[origin_code],
                            'destination': airport_objs[dest_code],
                            'arrival_time': arr_time,
                            'duration_minutes': duration,
                            'price': base_price,
                            'seats_total': 180,
                            'seats_available': random.randint(40, 180),
                            'class_type': 'economy',
                            'amenities': ['WiFi', 'In-flight meal'] if base_price > 7000 else ['Snacks'],
                        }
                    )
                    count += 1

        self.stdout.write(self.style.SUCCESS(f'✓ Seeded {len(AIRPORTS)} airports and ~{count} flights!'))
