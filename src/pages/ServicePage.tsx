import { ClinicInfoCard } from '../components/service/ClinicInfoCard'
import { ScheduleTable } from '../components/service/ScheduleTable'
import { PageIntro } from '../components/layout/PageIntro'
import { Reveal } from '../components/motion/Reveal'
import { useClinicStatus } from '../hooks/useClinicStatus'

export function ServicePage() {
  const { day, isOpen, label } = useClinicStatus()

  return (
    <>
      <PageIntro
        tag="Jadwal & kontak"
        title="Jadwal pelayanan"
        description="Datang pada jam pelayanan untuk pemeriksaan tekanan darah, konsultasi, dan pengambilan obat rutin."
      />
      <div className="svcgrid">
        <Reveal>
          <ScheduleTable today={day} />
        </Reveal>
        <Reveal delay={0.1}>
          <ClinicInfoCard isOpen={isOpen} statusLabel={label} />
        </Reveal>
      </div>
    </>
  )
}
