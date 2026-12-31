import { Head, Link } from '@inertiajs/react';
import { Ppr, PprBoundary } from 'inertia-ppr/react';

interface Statistics {
    activeUsers: number;
    monthlyRevenue: number;
}

interface DashboardProps {
    user?: { name: string };
    statistics?: Statistics;
}

export default function Dashboard({ user, statistics }: DashboardProps) {
    return (
        <Ppr>
            <Head title="Dashboard" />
            <main style={{ fontFamily: 'system-ui', padding: '2rem' }}>
                <h1>Dashboard</h1>
                <p>Welcome, {user?.name ?? '…'}</p>

                <PprBoundary
                    name="statistics"
                    fallback={<p data-testid="fallback">Loading statistics...</p>}
                >
                    {statistics ? (
                        <div data-testid="resolved">
                            <p>Active users: {statistics.activeUsers}</p>
                            <p>Revenue: ${statistics.monthlyRevenue}</p>
                        </div>
                    ) : null}
                </PprBoundary>

                <p>
                    <Link href="/dashboard">Reload dashboard</Link>
                </p>
            </main>
        </Ppr>
    );
}