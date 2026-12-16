import { ProfilView } from "@/components/dashboard/profil/profil-view";

export default function ProfilPage() {
  return (
    <section
      className="module-section profil-section"
      aria-labelledby="profil-heading"
    >
      <div className="module-head">
        <div className="module-title-wrap">
          <h2 id="profil-heading">Profil</h2>
        </div>
      </div>

      <ProfilView />
    </section>
  );
}
