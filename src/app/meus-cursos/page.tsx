import { currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { redirect } from "next/navigation";

export default async function MeusCursos() {
  const user = await currentUser();

  if (!user) {
    redirect("/sign-in");
  }

  const dbUser = await prisma.user.findUnique({
    where: { clerkId: user.id },
    select: { subscriptionStatus: true },
  });

  const isSubscribed = dbUser?.subscriptionStatus === "active";

  if (!isSubscribed) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center px-4 sm:px-6 py-10 bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="w-full max-w-2xl bg-white p-6 sm:p-10 md:p-12 rounded-2xl sm:rounded-3xl shadow-2xl border-4 border-yellow-400">
          <div className="text-5xl sm:text-7xl md:text-8xl mb-4 sm:mb-6">
            📚
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4 text-gray-800 leading-tight">
            Você ainda não tem acesso aos cursos
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-gray-600 mb-6 sm:mb-8">
            Adquira nosso curso completo e comece sua jornada no inglês hoje
            mesmo!
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
            <Button
              asChild
              size="lg"
              className="w-full sm:w-auto text-base sm:text-lg px-6 sm:px-8"
            >
              <Link href="/nossos-cursos">Ver Planos</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="w-full sm:w-auto text-base sm:text-lg px-6 sm:px-8"
            >
              <Link href="/aula-experimental">Aula Experimental</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 px-4 sm:px-6 py-10 sm:py-16 overflow-x-hidden">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-8 sm:mb-10 text-center text-gray-800 leading-tight">
          Meus Cursos
        </h1>

        <div className="grid gap-6 sm:gap-8">
          {/* Curso de Inglês Básico ao Intermediário (A1-B1) */}
          <div className="relative bg-white shadow-2xl rounded-2xl sm:rounded-3xl p-5 sm:p-6 md:p-8 border-4 border-blue-300 hover:shadow-3xl transition-all duration-300 sm:hover:scale-105 overflow-hidden">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage:
                  "url('https://raw.githubusercontent.com/Sullivan-code/english-audios/main/firstmaterial.png')",
              }}
            />
            <div className="absolute inset-0 bg-white/70 md:hidden" />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to right, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.96) 40%, rgba(255,255,255,0.82) 54%, rgba(255,255,255,0.25) 66%, transparent 78%)",
              }}
            />

            <div className="relative z-10 md:max-w-[55%]">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 mb-5 sm:mb-6">
                <div className="text-4xl sm:text-5xl md:text-6xl flex-shrink-0">
                  🇺🇸
                </div>
                <div className="min-w-0">
                  <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-blue-700 leading-tight break-words">
                    Inglês Básico ao Intermediário (A1-B1)
                  </h2>
                  <p className="text-sm sm:text-base md:text-xl text-gray-600 mt-1 sm:mt-2">
                    Curso completo com 60 lições + 10 revisões
                  </p>
                </div>
              </div>

              <div className="bg-blue-50 p-4 sm:p-5 rounded-xl sm:rounded-2xl mb-5 sm:mb-6 w-full max-w-md">
                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <span className="text-sm sm:text-base font-semibold text-gray-700">
                    Progresso
                  </span>
                  <span className="text-sm sm:text-base font-semibold text-blue-600 tabular-nums">
                    33%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div className="bg-green-500 h-3 rounded-full w-[33%]" />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full max-w-lg">
                <Button
                  asChild
                  size="lg"
                  className="w-full sm:flex-1 text-sm sm:text-base"
                >
                  <Link href="/cursos/offshore/lesson1">
                    Continuar de Onde Parei
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="w-full sm:flex-1 text-sm sm:text-base bg-white"
                >
                  <Link href="/ver-todas">Ver Todas as Lições</Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Curso de Inglês Intermediário ao Avançado (B1-B2) */}
          <div className="relative bg-white shadow-2xl rounded-2xl sm:rounded-3xl p-5 sm:p-6 md:p-8 border-4 border-amber-400 hover:shadow-3xl transition-all duration-300 sm:hover:scale-105 overflow-hidden">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage:
                  "url('https://raw.githubusercontent.com/Sullivan-code/english-audios/main/secondmaterial.png')",
              }}
            />
            <div className="absolute inset-0 bg-white/70 md:hidden" />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to right, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.96) 40%, rgba(255,255,255,0.82) 54%, rgba(255,255,255,0.25) 66%, transparent 78%)",
              }}
            />

            <div className="relative z-10 md:max-w-[55%]">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 mb-5 sm:mb-6">
                <div className="text-4xl sm:text-5xl md:text-6xl flex-shrink-0">
                  🎓
                </div>
                <div className="min-w-0">
                  <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-amber-700 leading-tight break-words">
                    Inglês Intermediário ao Avançado (B1-B2)
                  </h2>
                  <p className="text-sm sm:text-base md:text-xl text-gray-700 mt-1 sm:mt-2 font-medium">
                    Curso completo com 55 lições + 12 revisões
                  </p>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 p-4 sm:p-5 rounded-xl sm:rounded-2xl mb-5 sm:mb-6 w-full max-w-md">
                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <span className="text-sm sm:text-base font-semibold text-gray-700">
                    Progresso
                  </span>
                  <span className="text-sm sm:text-base font-bold text-amber-700 tabular-nums">
                    10%
                  </span>
                </div>
                <div className="w-full bg-amber-100 rounded-full h-3 overflow-hidden">
                  <div className="bg-amber-500 h-3 rounded-full w-[10%]" />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full max-w-lg">
                <Button
                  asChild
                  size="lg"
                  className="w-full sm:flex-1 text-sm sm:text-base bg-amber-600 hover:bg-amber-700 text-white font-semibold"
                >
                  <Link href="/cursos/ingles-intermediario-avancado/lesson1">
                    Continuar de Onde Parei
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="w-full sm:flex-1 text-sm sm:text-base bg-white border-amber-300 text-amber-800 hover:bg-amber-50 font-semibold"
                >
                  <Link href="/ver-todas-b1b2">Ver Todas as Lições</Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Curso de Inglês Avançado (C1-C2) */}
          <div className="relative bg-white shadow-2xl rounded-2xl sm:rounded-3xl p-5 sm:p-6 md:p-8 border-4 border-emerald-400 hover:shadow-3xl transition-all duration-300 sm:hover:scale-105 overflow-hidden">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage:
                  "url('https://raw.githubusercontent.com/Sullivan-code/english-audios/main/thirdmaterial.png')",
              }}
            />
            <div className="absolute inset-0 bg-white/70 md:hidden" />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to right, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.96) 40%, rgba(255,255,255,0.82) 54%, rgba(255,255,255,0.25) 66%, transparent 78%)",
              }}
            />

            <div className="relative z-10 md:max-w-[55%]">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 mb-5 sm:mb-6">
                <div className="text-4xl sm:text-5xl md:text-6xl flex-shrink-0">
                  🏆
                </div>
                <div className="min-w-0">
                  <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-emerald-700 leading-tight break-words">
                    Inglês Avançado (C1-C2)
                  </h2>
                  <p className="text-sm sm:text-base md:text-xl text-gray-600 mt-1 sm:mt-2">
                    Curso completo com 50 lições + 10 revisões
                  </p>
                </div>
              </div>

              <div className="bg-emerald-50 border border-emerald-200 p-4 sm:p-5 rounded-xl sm:rounded-2xl mb-5 sm:mb-6 w-full max-w-md">
                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <span className="text-sm sm:text-base font-semibold text-gray-700">
                    Progresso
                  </span>
                  <span className="text-sm sm:text-base font-bold text-emerald-700 tabular-nums">
                    0%
                  </span>
                </div>
                <div className="w-full bg-emerald-100 rounded-full h-3 overflow-hidden">
                  <div className="bg-emerald-500 h-3 rounded-full w-0" />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full max-w-lg">
                <Button
                  asChild
                  size="lg"
                  className="w-full sm:flex-1 text-sm sm:text-base bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                >
                  <Link href="/cursos/ingles-avancado/lesson1">
                    Iniciar Curso Avançado
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="w-full sm:flex-1 text-sm sm:text-base bg-white border-emerald-300 text-emerald-800 hover:bg-emerald-50 font-semibold"
                >
                  <Link href="/advanced">Ver Todas as Lições</Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Curso de Francês Básico ao Intermediário */}
          <div className="relative bg-white shadow-2xl rounded-2xl sm:rounded-3xl p-5 sm:p-6 md:p-8 border-4 border-red-300 hover:shadow-3xl transition-all duration-300 sm:hover:scale-105 overflow-hidden">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage:
                  "url('https://raw.githubusercontent.com/Sullivan-code/english-audios/main/frenchmaterial.png')",
              }}
            />
            <div className="absolute inset-0 bg-white/70 md:hidden" />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to right, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.96) 40%, rgba(255,255,255,0.82) 54%, rgba(255,255,255,0.25) 66%, transparent 78%)",
              }}
            />

            <div className="relative z-10 md:max-w-[55%]">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 mb-5 sm:mb-6">
                <div className="text-4xl sm:text-5xl md:text-6xl flex-shrink-0">
                  🇫🇷
                </div>
                <div className="min-w-0">
                  <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-red-700 leading-tight break-words">
                    Francês Básico ao Intermediário (A1-B1)
                  </h2>
                  <p className="text-sm sm:text-base md:text-xl text-gray-700 mt-1 sm:mt-2 font-medium">
                    Curso completo com 50 lições + 8 revisões
                  </p>
                </div>
              </div>

              <div className="bg-red-50 border border-red-200 p-4 sm:p-5 rounded-xl sm:rounded-2xl mb-5 sm:mb-6 w-full max-w-md">
                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <span className="text-sm sm:text-base font-semibold text-gray-700">
                    Progresso
                  </span>
                  <span className="text-sm sm:text-base font-bold text-red-700 tabular-nums">
                    15%
                  </span>
                </div>
                <div className="w-full bg-red-100 rounded-full h-3 overflow-hidden">
                  <div className="bg-red-500 h-3 rounded-full w-[15%]" />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full max-w-lg">
                <Button
                  asChild
                  size="lg"
                  className="w-full sm:flex-1 text-sm sm:text-base bg-red-600 hover:bg-red-700 text-white font-semibold"
                >
                  <Link href="/cursos/frances/lesson1">
                    Continuar de Onde Parei
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="w-full sm:flex-1 text-sm sm:text-base bg-white border-red-300 text-red-800 hover:bg-red-50 font-semibold"
                >
                  <Link href="/ver-todas-fr">Ver Todas as Lições</Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Curso de Inglês - Off Shore */}
          <div className="relative bg-white shadow-2xl rounded-2xl sm:rounded-3xl p-5 sm:p-6 md:p-8 border-4 border-orange-300 hover:shadow-3xl transition-all duration-300 sm:hover:scale-105 overflow-hidden">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage:
                  "url('https://raw.githubusercontent.com/Sullivan-code/english-audios/main/offshorematerial%2C.png')",
              }}
            />
            <div className="absolute inset-0 bg-white/70 md:hidden" />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to right, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.96) 40%, rgba(255,255,255,0.82) 54%, rgba(255,255,255,0.25) 66%, transparent 78%)",
              }}
            />

            <div className="relative z-10 md:max-w-[55%]">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 mb-5 sm:mb-6">
                <div className="text-4xl sm:text-5xl md:text-6xl flex-shrink-0">
                  ⛴️
                </div>
                <div className="min-w-0">
                  <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-orange-700 leading-tight break-words">
                    Inglês - Off Shore
                  </h2>
                  <p className="text-sm sm:text-base md:text-xl text-gray-700 mt-1 sm:mt-2 font-medium">
                    Curso especializado para profissionais embarcados - 40 lições
                    técnicas
                  </p>
                </div>
              </div>

              <div className="bg-orange-50 border border-orange-200 p-4 sm:p-5 rounded-xl sm:rounded-2xl mb-5 sm:mb-6 w-full max-w-md">
                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <span className="text-sm sm:text-base font-semibold text-gray-700">
                    Progresso
                  </span>
                  <span className="text-sm sm:text-base font-bold text-orange-700 tabular-nums">
                    0%
                  </span>
                </div>
                <div className="w-full bg-orange-100 rounded-full h-3 overflow-hidden">
                  <div className="bg-orange-500 h-3 rounded-full w-0" />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full max-w-lg">
                <Button
                  asChild
                  size="lg"
                  className="w-full sm:flex-1 text-sm sm:text-base bg-orange-600 hover:bg-orange-700 text-white font-semibold"
                >
                  <Link href="/cursos/offshore/lesson1-offshore">
                    Iniciar Curso Off Shore
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="w-full sm:flex-1 text-sm sm:text-base bg-white border-orange-300 text-orange-800 hover:bg-orange-50 font-semibold"
                >
                  <Link href="/ver-todas-os">Ver Todas as Lições</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Informações da assinatura */}
        <div className="mt-8 sm:mt-12 bg-white p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-lg border-2 border-gray-200">
          <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 text-gray-800">
            Informações da Assinatura
          </h3>
          <p className="text-sm sm:text-base text-gray-600">
            Status:{" "}
            <span className="text-green-600 font-semibold">Ativa</span>
          </p>
          <p className="text-sm sm:text-base text-gray-600 mt-1 sm:mt-2">
            Próxima cobrança: 15/04/2026
          </p>
        </div>
      </div>
    </div>
  );
}