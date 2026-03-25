from app import app, db
from models import User, Lab, Machine
from werkzeug.security import generate_password_hash

def seed():
    with app.app_context():
        # Drop and Recreate tables to fix schema issues (created_at missing)
        print("⚠️ Dropping all tables to fix schema...")
        db.drop_all()
        print("✅ Creating tables with updated schema...")
        db.create_all()

        # 1. Create Admin User
        admin = User(
            username='Logesh',
            email='admin@mca.edu',
            password_hash=generate_password_hash('JustDo'),
            role='Admin'
        )
        db.session.add(admin)
        print("✅ Admin user created: Logesh / JustDo")

        # 2. Seed Labs
        labs_data = [
            ('cc1', 'CC1', 'Computer Centre 1', 'Ground Floor', 64),
            ('cts', 'CTS', 'Cisco Training Suite', 'First Floor', 60),
            ('cc2', 'CC2', 'Computer Centre 2', 'Second Floor', 88),
        ]
        
        for lid, name, full, floor, seats in labs_data:
            lab = Lab(id=lid, name=name, full_name=full, floor=floor, total_seats=seats)
            db.session.add(lab)
            print(f"✅ Lab {name} seeded.")
            
            # Seed machines for this lab
            for i in range(1, seats + 1):
                m = Machine(
                    lab_id=lid,
                    machine_number=i,
                    label=f"{name.upper()}-M{str(i).zfill(2)}",
                    status='free'
                )
                db.session.add(m)

        db.session.commit()
        print("🚀 Seeding completed successfully!")

if __name__ == '__main__':
    seed()
