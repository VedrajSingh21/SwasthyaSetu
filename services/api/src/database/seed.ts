import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema/index.js';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';
import { assertLocalDemoConfig, localDatabaseUrl } from '../demo-config.js';

const candidateEnvPaths = [
  fileURLToPath(new URL('../../.env', import.meta.url)),
  fileURLToPath(new URL('../../../../.env', import.meta.url)),
];
for (const p of candidateEnvPaths) {
  if (existsSync(p)) {
    dotenv.config({ path: p });
  }
}

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error('DATABASE_URL is not set');
  process.exit(1);
}

assertLocalDemoConfig(process.env);
const client = postgres(localDatabaseUrl(connectionString), { connect_timeout: 5 });
const db = drizzle(client, { schema });

async function seed() {
  console.log('Seeding database...');

  try {
    const ids = await db.transaction(async (tx) => {
      if ((await tx.select().from(schema.districts).limit(1)).length) throw new Error('Demo database has already been seeded.');
      // 1. Create a fictional district
      const [district] = await tx.insert(schema.districts).values({
        name: 'Demo District Alpha',
        state: 'Demo State',
        code: 'DDA',
      }).returning();

      // 2. Create fictional services
      const [cardio, ecg, blood, followup] = await tx.insert(schema.services).values([
        { name: 'Cardiology consultation', type: 'Consultation' },
        { name: 'ECG', type: 'Diagnostic' },
        { name: 'Basic blood investigation', type: 'Diagnostic' },
        { name: 'Follow-up', type: 'Follow-up' },
      ]).returning();

      // 3. Create fictional facilities
      const [refFacility, facilityA, facilityB] = await tx.insert(schema.facilities).values([
        { name: 'Demo Primary Center (Referring)', type: 'PHC', districtId: district.id },
        { name: 'Demo Hospital A (No ECG)', type: 'DH', districtId: district.id },
        { name: 'Demo Hospital B (Fully Equipped)', type: 'DH', districtId: district.id },
      ]).returning();

      // 4. Create facility services
      await tx.insert(schema.facilityServices).values([
        // Facility A (Missing ECG)
        { facilityId: facilityA.id, serviceId: cardio.id, availabilityStatus: true },
        { facilityId: facilityA.id, serviceId: ecg.id, availabilityStatus: false }, // ECG unavailable
        { facilityId: facilityA.id, serviceId: blood.id, availabilityStatus: true },
        { facilityId: facilityA.id, serviceId: followup.id, availabilityStatus: true },
      
        // Facility B (Has everything)
        { facilityId: facilityB.id, serviceId: cardio.id, availabilityStatus: true },
        { facilityId: facilityB.id, serviceId: ecg.id, availabilityStatus: true },
        { facilityId: facilityB.id, serviceId: blood.id, availabilityStatus: true },
        { facilityId: facilityB.id, serviceId: followup.id, availabilityStatus: true },
      ]);

      // 5. Create facility capacity
      await tx.insert(schema.facilityCapacity).values([
        { facilityId: facilityA.id, serviceId: cardio.id, capacity: 10, currentLoad: 5 },
        { facilityId: facilityA.id, serviceId: blood.id, capacity: 50, currentLoad: 20 },
      
        { facilityId: facilityB.id, serviceId: cardio.id, capacity: 15, currentLoad: 8 },
        { facilityId: facilityB.id, serviceId: ecg.id, capacity: 5, currentLoad: 2 },
        { facilityId: facilityB.id, serviceId: blood.id, capacity: 50, currentLoad: 10 },
      ]);

      // 6. Create a fictional patient
      const [patient] = await tx.insert(schema.patients).values({
        name: 'John Doe (Demo)',
        districtId: district.id,
        gender: 'Male',
      }).returning();

      // 7. Create Care Bundle and Requirements
      const [careBundle] = await tx.insert(schema.careBundles).values({
        patientId: patient.id,
        title: 'Cardiac Evaluation (Demo)',
        priority: 'High',
        source: 'RULE_ENGINE',
      }).returning();

      await tx.insert(schema.careRequirements).values([
        { careBundleId: careBundle.id, serviceId: cardio.id, name: 'Cardiology consultation', requirementType: 'Consultation', status: 'REQUIRED', priority: 'High', sequence: 1 },
        { careBundleId: careBundle.id, serviceId: ecg.id, name: 'ECG', requirementType: 'Diagnostic', status: 'REQUIRED', priority: 'High', sequence: 2 },
        { careBundleId: careBundle.id, serviceId: blood.id, name: 'Basic blood investigation', requirementType: 'Diagnostic', status: 'REQUIRED', priority: 'Medium', sequence: 3 },
      ]);

      // 8. Create a referral and events
      const [referral] = await tx.insert(schema.referrals).values({
        patientId: patient.id,
        careBundleId: careBundle.id,
        referringFacilityId: refFacility.id,
        destinationFacilityId: facilityA.id,
        priority: 'High',
        status: 'BLOCKED',
        reason: 'ECG Unavailable at destination',
      }).returning();

      await tx.insert(schema.referralEvents).values([
        { referralId: referral.id, eventType: 'CREATED', newStatus: 'PENDING' },
        { referralId: referral.id, eventType: 'STATUS_CHANGED', previousStatus: 'PENDING', newStatus: 'BLOCKED', metadata: { reason: 'Missing ECG' } },
      ]);

      // 9. Create care journey
      const [journey] = await tx.insert(schema.careJourneys).values({
        patientId: patient.id,
        careBundleId: careBundle.id,
        currentStage: 'REFERRAL',
        status: 'ACTIVE',
      }).returning();

      await tx.insert(schema.careJourneyEvents).values([
        { journeyId: journey.id, stage: 'ASSESSMENT', eventType: 'COMPLETED' },
        { journeyId: journey.id, stage: 'REFERRAL', eventType: 'INITIATED' },
        { journeyId: journey.id, stage: 'REFERRAL', eventType: 'BLOCKED', metadata: { bottleneck: 'ECG' } },
      ]);

      // 10. Create bottleneck
      await tx.insert(schema.bottlenecks).values({
        districtId: district.id,
        facilityId: facilityA.id,
        service: 'ECG',
        bottleneckType: 'EQUIPMENT_UNAVAILABLE',
        severity: 'High',
        reason: 'Machine under maintenance',
        status: 'DETECTED',
      });

      return { demoPatientId: patient.id, demoFacilityId: facilityA.id };
    });
    console.log('Database seeded successfully with demo data!');
    console.log(JSON.stringify(ids));
  } catch {
    console.error('Error seeding demo database. Check that it is empty and initialized.');
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

seed();
