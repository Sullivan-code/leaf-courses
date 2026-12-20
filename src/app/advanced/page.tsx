// app/cursos/advanced/page.tsx
import { currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { redirect } from "next/navigation";
import { ArrowLeft, BookOpen, RefreshCw } from "lucide-react";

type Aula = {
  id: string;
  titulo: string;
  numero: string;
  tipo: "aula" | "revisao";
};

type Modulo = {
  id: number;
  titulo: string;
  aulas: Aula[];
};

export default async function VerTodasLicoesAdvanced() {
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
    redirect("/meus-cursos");
  }

  // Advanced: 60 lições (181 a 240) + 10 reviews (1 a 10 advanced)
  // Reviews a cada 6 lições.
  const modulos: Modulo[] = Array.from({ length: 10 }, (_, i) => {
    const moduloNumero = i + 21; // 21 a 30
    const reviewNumero = i + 1; // 1 a 10
    const primeiraLicao = 181 + i * 6; // 181, 187, 193, ... 235

    const aulas: Aula[] = Array.from({ length: 6 }, (_, j) => {
      const numeroLicao = primeiraLicao + j;
      return {
        id: `lesson${numeroLicao}`,
        titulo: `Lesson ${numeroLicao}`,
        numero: String(numeroLicao),
        tipo: "aula",
      };
    });

    aulas.push({
      id: `review${reviewNumero}-advanced`,
      titulo: `Review ${reviewNumero} advanced`,
      numero: String(reviewNumero),
      tipo: "revisao",
    });

    return {
      id: moduloNumero,
      titulo: `Módulo ${moduloNumero} - Advanced (Lessons ${primeiraLicao}-${primeiraLicao + 5})`,
      aulas,
    };
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-amber-50 to-stone-100 px-4 sm:px-6 py-10 sm:py-16">
      <div className="max-w-7xl mx-auto">
        {/* Header com botão voltar */}
        <div className="mb-8 flex items-center justify-between">
          <Button
            asChild
            variant="outline"
            className="gap-2 border-amber-300 text-amber-800 hover:bg-amber-50 font-semibold"
          >
            <Link href="/meus-cursos">
              <ArrowLeft className="w-4 h-4" />
              Voltar para Meus Cursos
            </Link>
          </Button>
          <h1 className="text-4xl font-bold text-center text-gray-800 hidden md:block">
            Todas as Lições - Advanced
          </h1>
          <div className="w-24"></div>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold text-center text-gray-800 mb-4 md:hidden leading-tight">
          Todas as Lições - Advanced
        </h1>
        <p className="text-center text-gray-600 mb-12 text-base sm:text-lg">
          Selecione qualquer aula para continuar seus estudos
        </p>

        {/* Lista de módulos */}
        <div className="space-y-8">
          {modulos.map((modulo) => (
            <div
              key={modulo.id}
              className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border-2 border-red-200 hover:shadow-3xl transition-all duration-300"
            >
              {/* Cabeçalho do módulo */}
              <div className="bg-gradient-to-r from-red-600 to-amber-700 p-5 sm:p-6">
                <h2 className="text-xl sm:text-2xl font-bold text-white leading-tight">
                  {modulo.titulo}
                </h2>
                <p className="text-red-100 mt-2 text-sm sm:text-base">
                  {modulo.aulas.length} aulas disponíveis
                </p>
              </div>

              {/* Grade de aulas */}
              <div className="p-4 sm:p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {modulo.aulas.map((aula) => (
                    <Link
                      key={aula.id}
                      href={`/cursos/advanced/${aula.id}`}
                    >
                      <div
                        className={`
                          group p-4 rounded-xl transition-all duration-300 cursor-pointer
                          ${
                            aula.tipo === "revisao"
                              ? "bg-amber-50 hover:bg-amber-100 border-2 border-amber-300"
                              : "bg-red-50 hover:bg-red-100 border-2 border-red-200"
                          }
                          hover:shadow-lg sm:hover:scale-105
                        `}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`
                              p-2 rounded-lg flex-shrink-0
                              ${
                                aula.tipo === "revisao"
                                  ? "bg-amber-200"
                                  : "bg-red-200"
                              }
                            `}
                          >
                            {aula.tipo === "revisao" ? (
                              <RefreshCw className="w-5 h-5 text-amber-900" />
                            ) : (
                              <BookOpen className="w-5 h-5 text-red-800" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3
                              className={`
                                font-semibold text-gray-800 transition-colors break-words
                                ${
                                  aula.tipo === "revisao"
                                    ? "group-hover:text-amber-800"
                                    : "group-hover:text-red-700"
                                }
                              `}
                            >
                              {aula.titulo}
                            </h3>
                            <p className="text-sm text-gray-500 mt-1">
                              {aula.tipo === "revisao" ? "Revisão" : "Lição"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Progresso geral */}
        <div className="mt-12 bg-white p-6 rounded-2xl shadow-lg border-2 border-amber-300">
          <h3 className="text-xl font-semibold mb-4 text-gray-800">
            Progresso Geral do Curso
          </h3>
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-600">Conclusão Total</span>
            <span className="text-red-700 font-semibold">0%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4 mb-4 overflow-hidden">
            <div className="bg-gradient-to-r from-red-600 to-amber-700 h-4 rounded-full w-0" />
          </div>
          <p className="text-sm text-gray-500">
            Continue estudando para completar todos os 10 módulos!
          </p>
        </div>
      </div>
    </div>
  );
}