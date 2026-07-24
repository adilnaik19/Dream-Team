import { PrismaClient, PlayerRole, TeamSide } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

type SeedPlayer = {
  name: string;
  team: TeamSide;
  role: PlayerRole;
  credits: number;
  selectionPct: number;
  captainPct: number;
  viceCaptainPct: number;
  projectedPoints: number;
  recentForm: number;
  battingOrder: number;
  bowlingType?: string;
  expectedOvers: number;
  riskRating: number;
};

// India vs Australia — confirmed Playing XI (11 + 11 = 22, no substitutes)
const players: SeedPlayer[] = [
  // India
  { name: 'Rohit Sharma', team: 'A', role: 'BAT', credits: 9.5, selectionPct: 78, captainPct: 22, viceCaptainPct: 14, projectedPoints: 62, recentForm: 8.1, battingOrder: 1, expectedOvers: 0, riskRating: 3 },
  { name: 'Shubman Gill', team: 'A', role: 'BAT', credits: 9, selectionPct: 71, captainPct: 15, viceCaptainPct: 16, projectedPoints: 58, recentForm: 7.6, battingOrder: 2, expectedOvers: 0, riskRating: 3 },
  { name: 'Virat Kohli', team: 'A', role: 'BAT', credits: 10, selectionPct: 88, captainPct: 34, viceCaptainPct: 22, projectedPoints: 70, recentForm: 8.6, battingOrder: 3, expectedOvers: 0, riskRating: 2 },
  { name: 'Shreyas Iyer', team: 'A', role: 'BAT', credits: 8.5, selectionPct: 55, captainPct: 6, viceCaptainPct: 9, projectedPoints: 48, recentForm: 6.9, battingOrder: 4, expectedOvers: 0, riskRating: 4 },
  { name: 'KL Rahul', team: 'A', role: 'WK', credits: 9, selectionPct: 66, captainPct: 10, viceCaptainPct: 12, projectedPoints: 54, recentForm: 7.4, battingOrder: 5, expectedOvers: 0, riskRating: 3 },
  { name: 'Hardik Pandya', team: 'A', role: 'AR', credits: 9.5, selectionPct: 82, captainPct: 18, viceCaptainPct: 20, projectedPoints: 65, recentForm: 7.9, battingOrder: 6, bowlingType: 'Right-arm fast-medium', expectedOvers: 7, riskRating: 4 },
  { name: 'Ravindra Jadeja', team: 'A', role: 'AR', credits: 9, selectionPct: 74, captainPct: 9, viceCaptainPct: 14, projectedPoints: 59, recentForm: 7.7, battingOrder: 7, bowlingType: 'Left-arm orthodox', expectedOvers: 10, riskRating: 3 },
  { name: 'Kuldeep Yadav', team: 'A', role: 'BOWL', credits: 8.5, selectionPct: 61, captainPct: 5, viceCaptainPct: 8, projectedPoints: 52, recentForm: 7.8, battingOrder: 9, bowlingType: 'Left-arm wrist spin', expectedOvers: 10, riskRating: 4 },
  { name: 'Jasprit Bumrah', team: 'A', role: 'BOWL', credits: 9.5, selectionPct: 85, captainPct: 12, viceCaptainPct: 15, projectedPoints: 63, recentForm: 8.4, battingOrder: 10, bowlingType: 'Right-arm fast', expectedOvers: 10, riskRating: 2 },
  { name: 'Mohammed Shami', team: 'A', role: 'BOWL', credits: 8.5, selectionPct: 57, captainPct: 4, viceCaptainPct: 6, projectedPoints: 50, recentForm: 7.5, battingOrder: 11, bowlingType: 'Right-arm fast', expectedOvers: 10, riskRating: 4 },
  { name: 'Mohammed Siraj', team: 'A', role: 'BOWL', credits: 8, selectionPct: 44, captainPct: 3, viceCaptainPct: 5, projectedPoints: 45, recentForm: 7.1, battingOrder: 8, bowlingType: 'Right-arm fast-medium', expectedOvers: 9, riskRating: 5 },

  // Australia
  { name: 'David Warner', team: 'B', role: 'BAT', credits: 9, selectionPct: 69, captainPct: 12, viceCaptainPct: 13, projectedPoints: 56, recentForm: 7.5, battingOrder: 1, expectedOvers: 0, riskRating: 4 },
  { name: 'Travis Head', team: 'B', role: 'BAT', credits: 9, selectionPct: 72, captainPct: 16, viceCaptainPct: 15, projectedPoints: 60, recentForm: 8.0, battingOrder: 2, bowlingType: 'Right-arm off break', expectedOvers: 3, riskRating: 4 },
  { name: 'Mitchell Marsh', team: 'B', role: 'AR', credits: 9, selectionPct: 64, captainPct: 10, viceCaptainPct: 12, projectedPoints: 57, recentForm: 7.6, battingOrder: 3, bowlingType: 'Right-arm medium', expectedOvers: 5, riskRating: 4 },
  { name: 'Steve Smith', team: 'B', role: 'BAT', credits: 9.5, selectionPct: 76, captainPct: 17, viceCaptainPct: 16, projectedPoints: 61, recentForm: 7.9, battingOrder: 4, expectedOvers: 0, riskRating: 3 },
  { name: 'Marnus Labuschagne', team: 'B', role: 'BAT', credits: 8.5, selectionPct: 48, captainPct: 5, viceCaptainPct: 7, projectedPoints: 47, recentForm: 6.8, battingOrder: 5, expectedOvers: 0, riskRating: 5 },
  { name: 'Josh Inglis', team: 'B', role: 'WK', credits: 8, selectionPct: 42, captainPct: 4, viceCaptainPct: 6, projectedPoints: 44, recentForm: 6.9, battingOrder: 6, expectedOvers: 0, riskRating: 5 },
  { name: 'Glenn Maxwell', team: 'B', role: 'AR', credits: 9.5, selectionPct: 79, captainPct: 19, viceCaptainPct: 18, projectedPoints: 64, recentForm: 8.2, battingOrder: 7, bowlingType: 'Right-arm off break', expectedOvers: 8, riskRating: 5 },
  { name: 'Pat Cummins', team: 'B', role: 'BOWL', credits: 9, selectionPct: 67, captainPct: 8, viceCaptainPct: 11, projectedPoints: 55, recentForm: 7.7, battingOrder: 8, bowlingType: 'Right-arm fast', expectedOvers: 10, riskRating: 3 },
  { name: 'Mitchell Starc', team: 'B', role: 'BOWL', credits: 9, selectionPct: 63, captainPct: 7, viceCaptainPct: 9, projectedPoints: 54, recentForm: 7.6, battingOrder: 9, bowlingType: 'Left-arm fast', expectedOvers: 10, riskRating: 4 },
  { name: 'Adam Zampa', team: 'B', role: 'BOWL', credits: 8.5, selectionPct: 58, captainPct: 6, viceCaptainPct: 8, projectedPoints: 51, recentForm: 7.8, battingOrder: 10, bowlingType: 'Right-arm leg spin', expectedOvers: 10, riskRating: 4 },
  { name: 'Josh Hazlewood', team: 'B', role: 'BOWL', credits: 8.5, selectionPct: 52, captainPct: 4, viceCaptainPct: 6, projectedPoints: 49, recentForm: 7.4, battingOrder: 11, bowlingType: 'Right-arm fast-medium', expectedOvers: 10, riskRating: 4 },
];

async function main() {
  // eslint-disable-next-line no-console
  console.log('Seeding database...');

  const passwordHash = await bcrypt.hash('Password123!', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@mydreamteam.dev' },
    update: {},
    create: {
      email: 'admin@mydreamteam.dev',
      name: 'Dream Team Admin',
      passwordHash,
      role: 'ADMIN',
    },
  });

  await prisma.user.upsert({
    where: { email: 'user@mydreamteam.dev' },
    update: {},
    create: {
      email: 'user@mydreamteam.dev',
      name: 'Demo User',
      passwordHash,
      role: 'USER',
    },
  });

  // Reset the demo match so re-seeding is idempotent.
  await prisma.match.deleteMany({ where: { name: 'India vs Australia' } });

  const match = await prisma.match.create({
    data: {
      name: 'India vs Australia',
      teamA: 'India',
      teamB: 'Australia',
      venue: 'Wankhede Stadium, Mumbai',
      toss: 'Australia won the toss and elected to bowl',
      matchType: 'ODI',
      startTime: new Date(Date.now() + 6 * 60 * 60 * 1000),
      status: 'UPCOMING',
      venueBias: 0.6,
      players: {
        create: players.map((p) => ({
          name: p.name,
          team: p.team,
          role: p.role,
          credits: p.credits,
          selectionPct: p.selectionPct,
          captainPct: p.captainPct,
          viceCaptainPct: p.viceCaptainPct,
          projectedPoints: p.projectedPoints,
          recentForm: p.recentForm,
          battingOrder: p.battingOrder,
          bowlingType: p.bowlingType,
          expectedOvers: p.expectedOvers,
          riskRating: p.riskRating,
        })),
      },
    },
    include: { players: true },
  });

  // eslint-disable-next-line no-console
  console.log(`Seeded admin=${admin.email}, match=${match.name} with ${match.players.length} players.`);
}

main()
  .catch((e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
