import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import CarouselSection from '@/components/ui/CarouselSection'
import SectionHeader from '@/components/ui/SectionHeader'
import Podium from '@/components/ui/Podium'
import Card from '@/components/ui/Card'
import { PageSkeleton } from '@/components/ui/Skeleton'
import { getHeroBanners, getFeaturedContent, getUpcomingRaces, getLatestRaces, getSeasons, getDrivers, getConstructors, getCircuits, getDriverStandings, getConstructorStandings } from '@/lib/api'
import type { HeroBanner, FeaturedContent, RaceWithRelations, Season, Driver, Constructor, Circuit, DriverStandingWithRelations, ConstructorStandingWithRelations } from '@/lib/types'
import { formatDateShort } from '@/lib/utils'

function HomeRaceCard({ race }: { race: RaceWithRelations }) {
  return (
    <Link
      to={`/races/${race.id}`}
      className="group block h-full overflow-hidden rounded-xl border border-white/10 bg-white/[0.035] transition-all duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.07]"
    >
      <div className="image-placeholder relative h-24 md:h-28">
        <div className="absolute left-3 top-3 rounded-md bg-f1-red px-2 py-1 text-[11px] font-bold leading-none text-white">
          R{race.round}
        </div>
      </div>
      <div className="space-y-1 p-3 md:p-4">
        <p className="line-clamp-2 min-h-[2.5rem] text-base font-bold leading-tight text-white transition-colors group-hover:text-f1-red">
          {race.name}
        </p>
        {race.circuit?.name && (
          <p className="truncate text-sm text-gray-500">{race.circuit.name}</p>
        )}
        <p className="text-xs text-gray-600">{formatDateShort(race.date)}</p>
      </div>
    </Link>
  )
}

export default function Home() {
  const [banners, setBanners] = useState<HeroBanner[]>([])
  const [featuredDrivers, setFeaturedDrivers] = useState<FeaturedContent[]>([])
  const [featuredTeams, setFeaturedTeams] = useState<FeaturedContent[]>([])
  const [featuredCircuits, setFeaturedCircuits] = useState<FeaturedContent[]>([])
  const [upcoming, setUpcoming] = useState<RaceWithRelations[]>([])
  const [latest, setLatest] = useState<RaceWithRelations[]>([])
  const [seasons, setSeasons] = useState<Season[]>([])
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [teams, setConstructors] = useState<Constructor[]>([])
  const [circuits, setCircuits] = useState<Circuit[]>([])
  const [driverStandings, setDriverStandings] = useState<DriverStandingWithRelations[]>([])
  const [constructorStandings, setConstructorStandings] = useState<ConstructorStandingWithRelations[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [b, fd, ft, fc, up, lat, s, d, cons, cir, ds, cs] = await Promise.all([
          getHeroBanners(),
          getFeaturedContent('driver'),
          getFeaturedContent('constructor'),
          getFeaturedContent('circuit'),
          getUpcomingRaces(10),
          getLatestRaces(10),
          getSeasons(),
          getDrivers(),
          getConstructors(),
          getCircuits(),
          getDriverStandings(),
          getConstructorStandings(),
        ])
        setBanners(b)
        setFeaturedDrivers(fd)
        setFeaturedTeams(ft)
        setFeaturedCircuits(fc)
        setUpcoming(up)
        setLatest(lat)
        setSeasons(s.slice(0, 10))
        setDrivers(d.slice(0, 10))
        setConstructors(cons.slice(0, 10))
        setCircuits(cir.slice(0, 10))
        setDriverStandings(ds.slice(0, 10))
        setConstructorStandings(cs.slice(0, 10))
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return <PageSkeleton />

  const currentBanner = banners[0]
  const latestSeason = seasons[0]
  const heroImageUrl = currentBanner?.image_url || undefined
  const hasHeroImage = Boolean(heroImageUrl)

  const podiumData = driverStandings.slice(0, 3).map(s => ({
    position: s.position || driverStandings.indexOf(s) + 1,
    driver_id: s.driver_id,
    name: `${s.driver?.first_name} ${s.driver?.last_name}`,
    teamName: s.driver?.code || '',
    points: s.points,
  }))

  const constructorPodium = constructorStandings.slice(0, 3).map(s => ({
    position: s.position || constructorStandings.indexOf(s) + 1,
    constructor_id: s.constructor_id,
    name: s.constructor?.name || '',
    points: s.points,
  }))

  return (
    <div className="pb-16 md:pb-0">
      {/* SECTION 1: Cinematic Hero */}
      <section
        className={`relative w-full overflow-hidden ${
          hasHeroImage ? 'min-h-[520px] h-[72vh] max-h-[760px]' : 'min-h-[360px] h-[46vh] max-h-[520px]'
        }`}
      >
        {hasHeroImage ? (
          <img
            src={heroImageUrl}
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 image-placeholder" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/40 to-[#050505]/10" />
        <div className="absolute inset-0 hero-gradient" />

        <div className="absolute bottom-0 left-0 right-0 px-4 sm:px-6 lg:px-8 pb-8 md:pb-12 lg:pb-14 max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
          >
            <p className="text-xs md:text-sm text-f1-red font-semibold uppercase tracking-[0.2em] mb-2">
              {latestSeason ? `${latestSeason.year} Season` : 'Formula 1'}
            </p>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.05] mb-4">
              {currentBanner?.title || 'GridFormula'}
            </h1>
            {currentBanner?.subtitle && (
              <p className="text-lg md:text-xl text-gray-400 max-w-xl mb-8">
                {currentBanner.subtitle}
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              {latestSeason && (
                <Link
                  to={`/races?season=${latestSeason.id}`}
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-f1-red px-4 text-sm font-semibold text-white transition-colors hover:bg-red-700 md:h-11 md:px-5"
                >
                  View Season
                </Link>
              )}
              {latest.length > 0 && (
                <Link
                  to={`/races/${latest[0].id}`}
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] px-4 text-sm font-semibold text-white transition-colors hover:bg-white/10 md:h-11 md:px-5"
                >
                  Latest Results
                </Link>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 2: Upcoming Races */}
      {upcoming.length > 0 && (
        <CarouselSection
          label="Calendar"
          title="Upcoming Races"
          linkTo="/races"
          linkText="View all"
        >
          {upcoming.map(race => (
            <div key={race.id} className="w-64 flex-shrink-0 md:w-72">
              <HomeRaceCard race={race} />
            </div>
          ))}
        </CarouselSection>
      )}

      {/* SECTION 3: Latest Results */}
      {latest.length > 0 && (
        <CarouselSection
          label="Recent"
          title="Latest Results"
          linkTo="/races"
          linkText="View all"
        >
          {latest.slice(0, 8).map(race => (
            <div key={race.id} className="w-64 flex-shrink-0 md:w-72">
              <HomeRaceCard race={race} />
            </div>
          ))}
        </CarouselSection>
      )}

      {/* SECTION 4: Driver Standings */}
      {driverStandings.length > 0 && (
        <section className="py-6 md:py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              label="Championship"
              title="Driver Standings"
              linkTo="/results"
              linkText="View all"
            />
            <Podium items={podiumData} type="drivers" />
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {driverStandings.slice(3, 10).map(s => (
                <Link key={s.id} to={`/drivers/${s.driver_id}`}>
                  <div className="glass rounded-xl p-3 flex items-center gap-3 hover:bg-white/[0.06] transition-colors">
                    <span className="text-sm font-bold text-gray-600 w-6 text-center">
                      {s.position || driverStandings.indexOf(s) + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {s.driver?.first_name} {s.driver?.last_name}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-white">{s.points}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 5: Constructor Standings */}
      {constructorStandings.length > 0 && (
        <section className="py-6 md:py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              label="Teams"
              title="Constructor Standings"
              linkTo="/results"
              linkText="View all"
            />
            <Podium items={constructorPodium} type="constructors" />
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {constructorStandings.slice(3, 10).map(s => (
                <Link key={s.id} to={`/teams/${s.constructor_id}`}>
                  <div className="glass rounded-xl p-3 flex items-center gap-3 hover:bg-white/[0.06] transition-colors">
                    <span className="text-sm font-bold text-gray-600 w-6 text-center">
                      {s.position || constructorStandings.indexOf(s) + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{s.constructor?.name}</p>
                    </div>
                    <span className="text-sm font-semibold text-white">{s.points}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 6: Featured Drivers */}
      {featuredDrivers.length > 0 && (
        <CarouselSection
          label="Legends"
          title="Featured Drivers"
          linkTo="/drivers"
          linkText="View all"
        >
          {featuredDrivers.map(fd => (
            <div key={fd.id} className="flex-shrink-0 w-48 md:w-56">
              <Link to={`/drivers/${fd.entity_id}`}>
                <Card
                  title={fd.title}
                  subtitle={fd.subtitle || undefined}
                  imageUrl={fd.image_url || undefined}
                  aspectRatio="aspect-[3/4]"
                />
              </Link>
            </div>
          ))}
        </CarouselSection>
      )}

      {drivers.length > 0 && !featuredDrivers.length && (
        <CarouselSection label="Grid" title="Drivers" linkTo="/drivers" linkText="View all">
          {drivers.map(d => (
            <div key={d.id} className="flex-shrink-0 w-48 md:w-56">
              <Link to={`/drivers/${d.id}`}>
                <Card
                  title={`${d.first_name} ${d.last_name}`}
                  subtitle={d.nationality || undefined}
                  aspectRatio="aspect-[3/4]"
                />
              </Link>
            </div>
          ))}
        </CarouselSection>
      )}

      {/* SECTION 7: Featured Teams */}
      {featuredTeams.length > 0 && (
        <CarouselSection label="Constructors" title="Featured Teams" linkTo="/teams" linkText="View all">
          {featuredTeams.map(ft => (
            <div key={ft.id} className="flex-shrink-0 w-64 md:w-72">
              <Link to={`/teams/${ft.entity_id}`}>
                <Card
                  title={ft.title}
                  subtitle={ft.subtitle || undefined}
                  imageUrl={ft.image_url || undefined}
                  aspectRatio="aspect-[16/10]"
                />
              </Link>
            </div>
          ))}
        </CarouselSection>
      )}

      {teams.length > 0 && !featuredTeams.length && (
        <CarouselSection label="Constructors" title="Teams" linkTo="/teams" linkText="View all">
          {teams.map(t => (
            <div key={t.id} className="flex-shrink-0 w-64 md:w-72">
              <Link to={`/teams/${t.id}`}>
                <Card
                  title={t.name}
                  subtitle={t.nationality || undefined}
                  aspectRatio="aspect-[16/10]"
                />
              </Link>
            </div>
          ))}
        </CarouselSection>
      )}

      {/* SECTION 8: Featured Circuits */}
      {featuredCircuits.length > 0 && (
        <CarouselSection label="Tracks" title="Featured Circuits" linkTo="/circuits" linkText="View all">
          {featuredCircuits.map(fc => (
            <div key={fc.id} className="flex-shrink-0 w-64 md:w-72">
              <Link to={`/circuits/${fc.entity_id}`}>
                <Card
                  title={fc.title}
                  subtitle={fc.subtitle || undefined}
                  imageUrl={fc.image_url || undefined}
                  aspectRatio="aspect-[16/9]"
                />
              </Link>
            </div>
          ))}
        </CarouselSection>
      )}

      {circuits.length > 0 && !featuredCircuits.length && (
        <CarouselSection label="Tracks" title="Circuits" linkTo="/circuits" linkText="View all">
          {circuits.map(c => (
            <div key={c.id} className="flex-shrink-0 w-64 md:w-72">
              <Link to={`/circuits/${c.id}`}>
                <Card
                  title={c.name}
                  subtitle={`${c.location || ''}, ${c.country || ''}`}
                  aspectRatio="aspect-[16/9]"
                />
              </Link>
            </div>
          ))}
        </CarouselSection>
      )}

      {/* SECTION 9: Historical Seasons */}
      {seasons.length > 0 && (
        <section className="py-6 md:py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader label="History" title="Seasons" />
            <div className="flex flex-wrap gap-2">
              {seasons.map(s => (
                <Link
                  key={s.id}
                  to={`/races?season=${s.id}`}
                  className="inline-flex h-9 items-center rounded-lg border border-white/10 bg-white/[0.03] px-4 text-sm font-medium text-gray-400 transition-colors hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
                >
                  {s.year}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
