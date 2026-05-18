import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <div className="min-h-screen flex flex-col sm:justify-center items-center pt-10 sm:pt-0 bg-[#FAFAF8] font-sans pb-10">
            <Head title="Daftar Akun" />

            {/* LOGO & JUDUL */}
            <div className="mb-8 text-center mt-8 sm:mt-0">
                <Link href="/" className="flex flex-col items-center gap-3">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#8CA875] to-[#6B8556] shadow-md flex items-center justify-center transform transition-transform hover:scale-105">
                        <span className="text-white font-bold text-3xl leading-none">C</span>
                    </div>
                    <span className="font-bold text-2xl tracking-tight text-[#3F4E35]">
                        Buat Akun Baru
                    </span>
                </Link>
                <p className="text-sm text-[#5A6D4B] mt-2">Mulai kolaborasi tulisanmu hari ini</p>
            </div>

            {/* KOTAK REGISTER */}
            <div className="w-full sm:max-w-md px-8 py-10 bg-white shadow-xl shadow-[#8CA875]/10 border border-[#E8EAE3] rounded-2xl">
                <form onSubmit={submit}>
                    <div>
                        <InputLabel htmlFor="name" value="Nama Lengkap" className="text-[#3F4E35] font-semibold" />

                        <TextInput
                            id="name"
                            name="name"
                            value={data.name}
                            className="mt-1 block w-full border-[#E8EAE3] focus:border-[#8CA875] focus:ring-[#8CA875] rounded-lg shadow-sm transition-colors"
                            autoComplete="name"
                            isFocused={true}
                            onChange={(e) => setData('name', e.target.value)}
                            required
                        />

                        <InputError message={errors.name} className="mt-2 text-red-500" />
                    </div>

                    <div className="mt-6">
                        <InputLabel htmlFor="email" value="Email" className="text-[#3F4E35] font-semibold" />

                        <TextInput
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            className="mt-1 block w-full border-[#E8EAE3] focus:border-[#8CA875] focus:ring-[#8CA875] rounded-lg shadow-sm transition-colors"
                            autoComplete="username"
                            onChange={(e) => setData('email', e.target.value)}
                            required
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
                            autoComplete="new-password"
                            onChange={(e) => setData('password', e.target.value)}
                            required
                        />

                        <InputError message={errors.password} className="mt-2 text-red-500" />
                    </div>

                    <div className="mt-6">
                        <InputLabel
                            htmlFor="password_confirmation"
                            value="Konfirmasi Password"
                            className="text-[#3F4E35] font-semibold"
                        />

                        <TextInput
                            id="password_confirmation"
                            type="password"
                            name="password_confirmation"
                            value={data.password_confirmation}
                            className="mt-1 block w-full border-[#E8EAE3] focus:border-[#8CA875] focus:ring-[#8CA875] rounded-lg shadow-sm transition-colors"
                            autoComplete="new-password"
                            onChange={(e) =>
                                setData('password_confirmation', e.target.value)
                            }
                            required
                        />

                        <InputError
                            message={errors.password_confirmation}
                            className="mt-2 text-red-500"
                        />
                    </div>

                    <div className="mt-8 flex flex-col gap-4">
                        <PrimaryButton 
                            className="w-full justify-center py-3 bg-[#8CA875] hover:bg-[#789361] active:bg-[#6B8556] focus:ring-[#8CA875] rounded-xl text-base transition-all transform hover:-translate-y-0.5 shadow-md hover:shadow-lg" 
                            disabled={processing}
                        >
                            Daftar Sekarang
                        </PrimaryButton>
                        
                        <div className="text-center text-sm text-[#5A6D4B]">
                            Sudah punya akun?{' '}
                            <Link href={route('login')} className="font-semibold text-[#8CA875] hover:text-[#6B8556] hover:underline transition-colors">
                                Masuk di sini
                            </Link>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}