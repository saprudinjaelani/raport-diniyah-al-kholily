import AccountSettingsForm from "@/components/layout/AccountSettingsForm";

export default function PengaturanAkunAdminPage() {
  return (
    <div className="space-y-5">
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <h1 className="text-lg font-bold text-[#155D3B]">Pengaturan Akun</h1>
        <p className="text-sm text-[#526259] mt-1">Kelola username dan password akun Anda.</p>
      </div>
      <AccountSettingsForm />
    </div>
  );
}
