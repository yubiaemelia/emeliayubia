import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;

    return (
        <>
            <Head title="Public Transit RFID Jeepney Tap-In/Tap-Out Fare System">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600" rel="stylesheet" />
            </Head>
            <div className="flex min-h-screen flex-col items-center bg-[#FDFDFC] p-6 text-[#1b1b18] lg:justify-center lg:p-8 dark:bg-[#0a0a0a]">
                <header className="mb-6 w-full max-w-[335px] text-sm not-has-[nav]:hidden lg:max-w-4xl">
                    <nav className="flex items-center justify-end gap-4">
                        {auth.user ? (
                            <Link
                                href={route('dashboard')}
                                className="inline-block rounded-sm border border-[#19140035] px-5 py-1.5 text-sm leading-normal text-[#1b1b18] hover:border-[#1915014a] dark:border-[#3E3E3A] dark:text-[#EDEDEC] dark:hover:border-[#62605b]"
                            >
                                Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={route('login')}
                                    className="inline-block rounded-sm border border-transparent px-5 py-1.5 text-sm leading-normal text-[#1b1b18] hover:border-[#19140035] dark:text-[#EDEDEC] dark:hover:border-[#3E3E3A]"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href={route('register')}
                                    className="inline-block rounded-sm border border-[#19140035] px-5 py-1.5 text-sm leading-normal text-[#1b1b18] hover:border-[#1915014a] dark:border-[#3E3E3A] dark:text-[#EDEDEC] dark:hover:border-[#62605b]"
                                >
                                    Register
                                </Link>
                            </>
                        )}
                    </nav>
                </header>
                <div className="flex w-full items-center justify-center opacity-100 transition-opacity duration-750 lg:grow starting:opacity-0">
                    <main className="flex w-full max-w-[335px] flex-col-reverse lg:max-w-4xl lg:flex-row">
                        <div className="flex-1 rounded-br-lg rounded-bl-lg bg-white p-6 pb-12 text-[13px] leading-[20px] shadow-[inset_0px_0px_0px_1px_rgba(26,26,0,0.16)] lg:rounded-tl-lg lg:rounded-br-none lg:p-20 dark:bg-[#161615] dark:text-[#EDEDEC] dark:shadow-[inset_0px_0px_0px_1px_#fffaed2d]">
                            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#f53003] dark:text-[#FF4433]">
                                Transit fare automation
                            </p>
                            <h1 className="mb-3 text-3xl font-semibold leading-tight text-[#1b1b18] dark:text-[#F5F5F4]">
                                Public Transit RFID Jeepney Tap-In/Tap-Out Fare System
                            </h1>
                            <p className="mb-4 text-[#706f6c] dark:text-[#A1A09A]">
                                Manage route operations, stage validation, passenger cards, and fare transactions in one digital system for jeepney transport.
                            </p>
                            <ul className="mb-6 space-y-3 text-sm text-[#1b1b18] dark:text-[#EDEDEC]">
                                <li className="flex items-center gap-3">
                                    <span className="h-2.5 w-2.5 rounded-full bg-[#f53003]" />
                                    <span>Tap-in and tap-out fare capture</span>
                                </li>
                                <li className="flex items-center gap-3">
                                    <span className="h-2.5 w-2.5 rounded-full bg-[#f53003]" />
                                    <span>Passenger card balance tracking</span>
                                </li>
                                <li className="flex items-center gap-3">
                                    <span className="h-2.5 w-2.5 rounded-full bg-[#f53003]" />
                                    <span>Jeepney route and stage validation</span>
                                </li>
                            </ul>
                            <div className="flex gap-3 text-sm leading-normal">
                                {auth.user ? (
                                    <Link
                                        href={route('dashboard')}
                                        className="inline-block rounded-sm border border-black bg-[#1b1b18] px-5 py-1.5 text-sm leading-normal text-white hover:border-black hover:bg-black dark:border-[#eeeeec] dark:bg-[#eeeeec] dark:text-[#1C1C1A] dark:hover:border-white dark:hover:bg-white"
                                    >
                                        Go to dashboard
                                    </Link>
                                ) : (
                                    <>
                                        <Link
                                            href={route('login')}
                                            className="inline-block rounded-sm border border-black bg-[#1b1b18] px-5 py-1.5 text-sm leading-normal text-white hover:border-black hover:bg-black dark:border-[#eeeeec] dark:bg-[#eeeeec] dark:text-[#1C1C1A] dark:hover:border-white dark:hover:bg-white"
                                        >
                                            Sign in
                                        </Link>
                                        <Link
                                            href={route('register')}
                                            className="inline-block rounded-sm border border-[#19140035] px-5 py-1.5 text-sm leading-normal text-[#1b1b18] hover:border-[#1915014a] dark:border-[#3E3E3A] dark:text-[#EDEDEC] dark:hover:border-[#62605b]"
                                        >
                                            Create account
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>
                        <div className="relative -mb-px aspect-[335/376] w-full shrink-0 overflow-hidden rounded-t-lg bg-[#fff2f2] lg:mb-0 lg:-ml-px lg:aspect-auto lg:w-[438px] lg:rounded-t-none lg:rounded-r-lg dark:bg-[#1D0002]">
                            <div className="flex h-full items-center justify-center p-8">
                                <div className="w-full max-w-[320px] rounded-2xl border border-[#f6d2d0] bg-white p-6 shadow-lg dark:border-[#3E3E3A] dark:bg-[#161615]">
                                    <div className="mb-4 flex items-center justify-between">
                                        <div>
                                            <p className="text-xs uppercase tracking-[0.2em] text-[#706f6c] dark:text-[#A1A09A]">System</p>
                                            <p className="text-lg font-semibold">RFID Fare</p>
                                        </div>
                                        <div className="rounded-full bg-[#f53003] px-2 py-1 text-xs font-medium text-white">Live</div>
                                    </div>
                                    <div className="space-y-3 text-sm">
                                        <div className="rounded-xl bg-[#fff7f5] p-3 dark:bg-[#211513]">
                                            <p className="text-[#706f6c] dark:text-[#A1A09A]">Card ID</p>
                                            <p className="mt-1 font-semibold">JPT-1048</p>
                                        </div>
                                        <div className="rounded-xl bg-[#fff7f5] p-3 dark:bg-[#211513]">
                                            <p className="text-[#706f6c] dark:text-[#A1A09A]">Current fare</p>
                                            <p className="mt-1 font-semibold">?18.00</p>
                                        </div>
                                        <div className="rounded-xl bg-[#fff7f5] p-3 dark:bg-[#211513]">
                                            <p className="text-[#706f6c] dark:text-[#A1A09A]">Route status</p>
                                            <p className="mt-1 font-semibold text-emerald-600">Tap accepted</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        </>
    );
}
