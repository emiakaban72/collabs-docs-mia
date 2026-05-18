import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        
        <div className="min-h-screen flex flex-col sm:justify-center items-center pt-6 sm:pt-0 bg-[#FAFAF8] font-sans">
            <Head title="Log in" />

            {/* LOGO & JUDUL */}
            <div className="mb-8 text-center">
                <Link href="/" className="flex flex-col items-center gap-3">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#8CA875] to-[#6B8556] shadow-md flex items-center justify-center transform transition-transform hover:scale-105">
                        <span className="text-white font-bold text-3xl leading-none">C</span>
                    </div>
                    <span className="font-bold text-2xl tracking-tight text-[#3F4E35]">
                        Masuk ke Akun
                    </span>
                </Link>
                <p className="text-sm text-[#5A6D4B] mt-2">Lanjutkan karya tulismu hari ini</p>
            </div>

            {/* KOTAK LOGIN */}
            <div className="w-full sm:max-w-md px-8 py-10 bg-white shadow-xl shadow-[#8CA875]/10 border border-[#E8EAE3] rounded-2xl">
                
                {status && (
                    <div className="mb-4 text-sm font-medium text-[#8CA875] bg-[#FAFAF8] p-3 rounded-lg border border-[#8CA875]/20 text-center">
                        {status}
                    </div>
                )}

                <form onSubmit={submit}>
                    <div>
                        <InputLabel htmlFor="email" value="Email" className="text-[#3F4E35] font-semibold" />

                        <TextInput
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            className="mt-1 block w-full border-[#E8EAE3] focus:border-[#8CA875] focus:ring-[#8CA875] rounded-lg shadow-sm transition-colors"
                            autoComplete="username"
                            isFocused={true}
                            onChange={(e) => setData('email', e.target.value)}
                        />

                        <InputError message={errors.email} className="mt-2 text-red-500" />
                    </div>

                    <div className="mt-6">
                        <InputLabel htmlFor="password" value="Password" className="text-[#3F4E35] font-semibold" />

                        <TextInput
                            id="password"
                            type="password"
                            name="password"
                            value={data.password}
                            className="mt-1 block w-full border-[#E8EAE3] focus:border-[#8CA875] focus:ring-[#8CA875] rounded-lg shadow-sm transition-colors"
                            autoComplete="current-password"
                            onChange={(e) => setData('password', e.target.value)}
                        />

                        <InputError message={errors.password} className="mt-2 text-red-500" />
                    </div>

                    <div className="mt-6 flex items-center justify-between">
                        <label className="flex items-center cursor-pointer group">
                            <Checkbox
                                name="remember"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="text-[#8CA875] border-[#E8EAE3] rounded focus:ring-[#8CA875]"
                            />
                            <span className="ms-2 text-sm text-[#5A6D4B] group-hover:text-[#3F4E35] transition-colors">
                                Ingat saya
                            </span>
                        </label>

                        {canResetPassword && (
                            <Link
                                href={route('password.request')}
                                className="text-sm text-[#5A6D4B] hover:text-[#8CA875] transition-colors hover:underline focus:outline-none focus:ring-2 focus:ring-[#8CA875] focus:ring-offset-2 rounded-md"
                            >
                                Lupa password?
                            </Link>
                        )}
                    </div>

                    <div className="mt-8 flex flex-col gap-4">
                        <PrimaryButton 
                            className="w-full justify-center py-3 bg-[#8CA875] hover:bg-[#789361] active:bg-[#6B8556] focus:ring-[#8CA875] rounded-xl text-base transition-all transform hover:-translate-y-0.5 shadow-md hover:shadow-lg" 
                            disabled={processing}
                        >
                            Masuk
                        </PrimaryButton>
                        
                        <div className="text-center text-sm text-[#5A6D4B]">
                            Belum punya akun?{' '}
                            <Link href={route('register')} className="font-semibold text-[#8CA875] hover:text-[#6B8556] hover:underline transition-colors">
                                Daftar sekarang
                            </Link>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}