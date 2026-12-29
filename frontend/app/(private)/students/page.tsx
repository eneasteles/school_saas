"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

type Student = {
  id: string;
  tenant_id: string;
  person_id: string;
  name: string;
  registration: string;
  class_id: string | null;
  birth_date: string | null;
  guardians: StudentGuardianRef[];
  student_email: string | null;
  photo_url: string | null;
  notes: string | null;
  social_name: string | null;
  gender: string | null;
  nationality: string | null;
  place_of_birth: string | null;
  address: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  blood_type: string | null;
  allergies: string | null;
  medications: string | null;
  health_notes: string | null;
  enrollment_status: string | null;
  enrollment_date: string | null;
  is_inclusion: boolean | null;
  inclusion_type: string | null;
};

type StudentGuardianRef = {
  id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
};

type Guardian = {
  id: string;
  person_id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  is_active: boolean;
};

type ParentPerson = {
  id: string;
  full_name: string;
  phone: string | null;
  parent_student_ids?: string[];
  pickup_student_ids?: string[];
  is_active: boolean;
};

type ClassItem = {
  id: string;
  name: string;
  grade: string;
  year: number;
};

type Person = {
  person_id?: string;
  id?: string;
  person_type?: string;
  role_codes?: string[];
  full_name: string;
  email: string | null;
  notes: string | null;
};

type StudentLaunchOption = {
  person_id: string;
  full_name: string;
  email: string | null;
  notes: string | null;
  student_id: string | null;
  student_registration: string | null;
};

const API = process.env.NEXT_PUBLIC_API_BASE;
const DEFAULT_NATIONALITY = "brasileira(o)";
const ENROLLMENT_STATUS_OPTIONS = [
  { value: "", label: "Não informado" },
  { value: "active", label: "Ativo" },
  { value: "inactive", label: "Inativo" },
  { value: "transferred", label: "Transferido" },
  { value: "graduated", label: "Concluído" },
];
const GENDER_OPTIONS = [
  { value: "", label: "Não informado" },
  { value: "feminino", label: "Feminino" },
  { value: "masculino", label: "Masculino" },
  { value: "nao-binario", label: "Não-binário" },
  { value: "outro", label: "Outro" },
  { value: "prefiro-nao-informar", label: "Prefiro não informar" },
];

export default function StudentsPage() {
  const router = useRouter();
  const formCardRef = useRef<HTMLDivElement | null>(null);

  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [guardians, setGuardians] = useState<Guardian[]>([]);
  const [parentPeople, setParentPeople] = useState<ParentPerson[]>([]);
  const [pickupPeople, setPickupPeople] = useState<ParentPerson[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  const [studentPeople, setStudentPeople] = useState<Person[]>([]);
  const [selectedPersonId, setSelectedPersonId] = useState("");
  const [studentPersonSearch, setStudentPersonSearch] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [studentPhoto, setStudentPhoto] = useState("");
  const [socialName, setSocialName] = useState("");
  const [gender, setGender] = useState("");
  const [nationality, setNationality] = useState(DEFAULT_NATIONALITY);
  const [placeOfBirth, setPlaceOfBirth] = useState("");
  const [emergencyContactName, setEmergencyContactName] = useState("");
  const [emergencyContactPhone, setEmergencyContactPhone] = useState("");
  const [bloodType, setBloodType] = useState("");
  const [allergies, setAllergies] = useState("");
  const [medications, setMedications] = useState("");
  const [healthNotes, setHealthNotes] = useState("");
  const [enrollmentStatus, setEnrollmentStatus] = useState("");
  const [enrollmentDate, setEnrollmentDate] = useState("");
  const [isInclusion, setIsInclusion] = useState<"" | "true" | "false">("");
  const [inclusionType, setInclusionType] = useState("");
  const [newStudentClassId, setNewStudentClassId] = useState<string>("");
  const [selectedGuardianIds, setSelectedGuardianIds] = useState<string[]>([]);
  const [search, setSearch] = useState("");

  const token = useMemo(() => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("token");
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);

  function requireAuthOrRedirect() {
    const t = localStorage.getItem("token");
    const tid = localStorage.getItem("tenant_id");
    if (!t || !tid) {
      router.replace("/login");
      return null;
    }
    return { token: t };
  }

  async function loadClasses() {
    const auth = requireAuthOrRedirect();
    if (!auth || !API) return;

    const res = await fetch(`${API}/classes`, {
      headers: { Authorization: `Bearer ${auth.token}` },
      cache: "no-store",
    });

    if (!res.ok) {
      const txt = await res.text();
      throw new Error(txt || "Erro carregando turmas");
    }

    const data = (await res.json()) as ClassItem[];
    setClasses(data);
  }

  async function loadGuardians() {
    const auth = requireAuthOrRedirect();
    if (!auth || !API) return;

    const res = await fetch(`${API}/guardians`, {
      headers: { Authorization: `Bearer ${auth.token}` },
      cache: "no-store",
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(txt || "Erro carregando responsáveis vinculados");
    }
    const data = (await res.json()) as Guardian[];
    setGuardians(data);
  }

  async function loadParentPeople() {
    const auth = requireAuthOrRedirect();
    if (!auth || !API) return;

    const res = await fetch(`${API}/people?person_type=parent&is_active=true`, {
      headers: { Authorization: `Bearer ${auth.token}` },
      cache: "no-store",
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(txt || "Erro carregando pais/mães");
    }
    const data = (await res.json()) as ParentPerson[];
    setParentPeople(data.filter((p) => p.is_active));
  }

  async function loadPickupPeople() {
    const auth = requireAuthOrRedirect();
    if (!auth || !API) return;

    const res = await fetch(`${API}/people?person_type=pickup_authorized&is_active=true`, {
      headers: { Authorization: `Bearer ${auth.token}` },
      cache: "no-store",
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(txt || "Erro carregando autorizados para busca");
    }
    const data = (await res.json()) as ParentPerson[];
    setPickupPeople(data.filter((p) => p.is_active));
  }

  async function loadStudents() {
    setError(null);
    setLoading(true);

    const auth = requireAuthOrRedirect();
    if (!auth || !API) {
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API}/students`, {
        headers: { Authorization: `Bearer ${auth.token}` },
        cache: "no-store",
      });

      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || "Erro carregando alunos");
      }

      const data = (await res.json()) as Student[];
      setStudents(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro inesperado");
    } finally {
      setLoading(false);
    }
  }

  async function loadStudentPeople() {
    const auth = requireAuthOrRedirect();
    if (!auth || !API) return;
    let raw: Person[] = [];
    try {
      const res = await fetch(`${API}/students/available-people`, {
        headers: { Authorization: `Bearer ${auth.token}` },
        cache: "no-store",
      });
      if (!res.ok) throw new Error(await res.text());
      raw = (await res.json()) as Person[];
    } catch {
      try {
        const fallbackRes = await fetch(`${API}/people?person_type=student&is_active=true`, {
          headers: { Authorization: `Bearer ${auth.token}` },
          cache: "no-store",
        });
        if (!fallbackRes.ok) throw new Error(await fallbackRes.text());
        raw = (await fallbackRes.json()) as Person[];
      } catch {
        const broadRes = await fetch(`${API}/people?is_active=true`, {
          headers: { Authorization: `Bearer ${auth.token}` },
          cache: "no-store",
        });
        if (!broadRes.ok) {
          const txt = await broadRes.text();
          throw new Error(txt || "Erro carregando cadastros de aluno");
        }
        const allPeople = (await broadRes.json()) as Person[];
        raw = allPeople.filter((p) => {
          const roles = p.role_codes ?? [];
          return p.person_type === "student" || roles.includes("student");
        });
      }
    }

    let normalized = raw
      .map((p) => normalizePersonOption(p))
      .filter((p) => p.person_id.length > 0);

    // Final fallback: if there is no candidate at all, list generic people
    // not yet launched as students so the flow never blocks.
    if (normalized.length === 0) {
      const broadRes = await fetch(`${API}/people?is_active=true`, {
        headers: { Authorization: `Bearer ${auth.token}` },
        cache: "no-store",
      });
      if (broadRes.ok) {
        const allPeople = (await broadRes.json()) as Person[];
        normalized = allPeople
          .filter((p) => isStudentLikePerson(p))
          .map((p) => normalizePersonOption(p))
          .filter((p) => p.person_id.length > 0);
      }
    }
    setStudentPeople(normalized);
  }

  async function reloadAll() {
    try {
      await Promise.all([
        loadClasses(),
        loadStudents(),
        loadGuardians(),
        loadParentPeople(),
        loadPickupPeople(),
        loadStudentPeople(),
      ]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro inesperado");
      setLoading(false);
    }
  }

  function resetStudentForm() {
    setSelectedPersonId("");
    setBirthDate("");
    setStudentEmail("");
    setStudentPhoto("");
    setSocialName("");
    setGender("");
    setNationality(DEFAULT_NATIONALITY);
    setPlaceOfBirth("");
    setEmergencyContactName("");
    setEmergencyContactPhone("");
    setBloodType("");
    setAllergies("");
    setMedications("");
    setHealthNotes("");
    setEnrollmentStatus("");
    setEnrollmentDate("");
    setIsInclusion("");
    setInclusionType("");
    setNewStudentClassId("");
    setSelectedGuardianIds([]);
    setError(null);
  }

  function selectStudentForEditing(personId: string) {
    setSelectedPersonId(personId);
    formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function createStudent(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const auth = requireAuthOrRedirect();
    if (!auth || !API) return;

    const selectedOption = availableStudentPeople.find((p) => p.person_id === selectedPersonId.trim());
    const selectedRegistration = selectedOption?.student_registration ?? extractStudentRegistration(selectedOption?.notes ?? null);

    if (!selectedOption) {
      setError("Selecione um cadastro tipo aluno.");
      return;
    }
    if (!selectedRegistration) {
      setError("Matrícula não encontrada no cadastro único. Edite o cadastro da pessoa e informe a matrícula.");
      return;
    }

    setBusy(true);
    try {
      if (selectedOption.student_id) {
        const profileRes = await fetch(`${API}/students/${selectedOption.student_id}/profile`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${auth.token}`,
          },
          body: JSON.stringify({
            birth_date: birthDate || null,
            student_email: (studentEmail || selectedOption.email || "").trim() || null,
            photo_url: studentPhoto || null,
            social_name: socialName.trim() || null,
            gender: gender.trim() || null,
            nationality: nationality.trim() || DEFAULT_NATIONALITY,
            place_of_birth: placeOfBirth.trim() || null,
            emergency_contact_name: emergencyContactName.trim() || null,
            emergency_contact_phone: emergencyContactPhone.trim() || null,
            blood_type: bloodType.trim() || null,
            allergies: allergies.trim() || null,
            medications: medications.trim() || null,
            health_notes: healthNotes.trim() || null,
            enrollment_status: enrollmentStatus || null,
            enrollment_date: enrollmentDate || null,
            is_inclusion: isInclusion === "" ? null : isInclusion === "true",
            inclusion_type: inclusionType.trim() || null,
          }),
        });
        if (!profileRes.ok) throw new Error(await profileRes.text());

        const classRes = await fetch(`${API}/students/${selectedOption.student_id}/class`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${auth.token}`,
          },
          body: JSON.stringify({ class_id: newStudentClassId || null }),
        });
        if (!classRes.ok) throw new Error(await classRes.text());

        const guardiansRes = await fetch(`${API}/students/${selectedOption.student_id}/guardians`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${auth.token}`,
          },
          body: JSON.stringify({ guardian_ids: selectedGuardianIds }),
        });
        if (!guardiansRes.ok) throw new Error(await guardiansRes.text());
      } else {
        const res = await fetch(`${API}/students`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${auth.token}`,
          },
          body: JSON.stringify({
            person_id: selectedOption.person_id,
            name: selectedOption.full_name,
            registration: selectedRegistration,
            class_id: newStudentClassId || null,
            birth_date: birthDate || null,
            guardian_ids: selectedGuardianIds,
            student_email: (studentEmail || selectedOption.email || "").trim() || null,
            photo_url: studentPhoto || null,
            notes: selectedOption.notes || null,
            social_name: socialName.trim() || null,
            gender: gender.trim() || null,
            nationality: nationality.trim() || DEFAULT_NATIONALITY,
            place_of_birth: placeOfBirth.trim() || null,
            emergency_contact_name: emergencyContactName.trim() || null,
            emergency_contact_phone: emergencyContactPhone.trim() || null,
            blood_type: bloodType.trim() || null,
            allergies: allergies.trim() || null,
            medications: medications.trim() || null,
            health_notes: healthNotes.trim() || null,
            enrollment_status: enrollmentStatus || null,
            enrollment_date: enrollmentDate || null,
            is_inclusion: isInclusion === "" ? null : isInclusion === "true",
            inclusion_type: inclusionType.trim() || null,
          }),
        });
        if (!res.ok) {
          const txt = await res.text();
          throw new Error(txt || "Erro criando aluno");
        }
      }

      resetStudentForm();
      await Promise.all([loadStudents(), loadStudentPeople()]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro inesperado");
    } finally {
      setBusy(false);
    }
  }

  async function deleteStudent(studentId: string) {
    setError(null);

    const auth = requireAuthOrRedirect();
    if (!auth || !API) return;

    setBusy(true);
    try {
      const res = await fetch(`${API}/students/${studentId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${auth.token}` },
      });

      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || "Erro deletando aluno");
      }

      await loadStudents();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro inesperado");
    } finally {
      setBusy(false);
    }
  }

  function logout() {
    localStorage.removeItem("tenant_id");
    localStorage.removeItem("token");
    localStorage.removeItem("school_name");
    localStorage.removeItem("school_code");
    router.push("/login");
  }

  function classLabel(classId: string | null) {
    if (!classId) return "Sem turma";
    const found = classes.find((c) => c.id === classId);
    if (!found) return "Turma não encontrada";
    return `${found.grade} - ${found.name} (${found.year})`;
  }

  const filteredStudents = students.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.registration.toLowerCase().includes(q) ||
      s.guardians.some((g) => g.full_name.toLowerCase().includes(q))
    );
  });

  const availableStudentPeople = useMemo<StudentLaunchOption[]>(() => {
    const byPerson = new Map<string, StudentLaunchOption>();

    students.forEach((s) => {
      byPerson.set(s.person_id, {
        person_id: s.person_id,
        full_name: s.name,
        email: s.student_email,
        notes: s.notes,
        student_id: s.id,
        student_registration: s.registration,
      });
    });

    studentPeople.forEach((p) => {
      const existing = byPerson.get(p.person_id ?? "");
      if (existing) {
        byPerson.set(existing.person_id, {
          ...existing,
          full_name: p.full_name || existing.full_name,
          email: p.email ?? existing.email,
          notes: p.notes ?? existing.notes,
        });
      } else {
        byPerson.set(p.person_id ?? "", {
          person_id: p.person_id ?? "",
          full_name: p.full_name,
          email: p.email,
          notes: p.notes,
          student_id: null,
          student_registration: null,
        });
      }
    });

    return Array.from(byPerson.values())
      .filter((p) => p.person_id.length > 0)
      .sort((a, b) => a.full_name.localeCompare(b.full_name));
  }, [studentPeople, students]);

  const linkedParentsForSelectedStudent = useMemo(() => {
    if (!selectedPersonId) return [] as ParentPerson[];
    const selectedOption = availableStudentPeople.find((p) => p.person_id === selectedPersonId.trim());
    const selectedStudentId = selectedOption?.student_id ?? null;
    if (!selectedStudentId) return [] as ParentPerson[];

    return parentPeople
      .filter((p) => (p.parent_student_ids ?? []).includes(selectedStudentId))
      .sort((a, b) => a.full_name.localeCompare(b.full_name));
  }, [selectedPersonId, availableStudentPeople, parentPeople]);

  const linkedPickupForSelectedStudent = useMemo(() => {
    if (!selectedPersonId) return [] as ParentPerson[];
    const selectedOption = availableStudentPeople.find((p) => p.person_id === selectedPersonId.trim());
    const selectedStudentId = selectedOption?.student_id ?? null;
    if (!selectedStudentId) return [] as ParentPerson[];

    return pickupPeople
      .filter((p) => (p.pickup_student_ids ?? []).includes(selectedStudentId))
      .sort((a, b) => a.full_name.localeCompare(b.full_name));
  }, [selectedPersonId, availableStudentPeople, pickupPeople]);

  const filteredAvailableStudentPeople = useMemo(() => {
    const q = studentPersonSearch.trim().toLowerCase();
    if (!q) return availableStudentPeople;
    return availableStudentPeople.filter((p) => {
      const registration =
        p.student_registration ??
        extractStudentRegistration(p.notes) ??
        "";
      return (
        p.full_name.toLowerCase().includes(q) ||
        (p.email ?? "").toLowerCase().includes(q) ||
        registration.toLowerCase().includes(q)
      );
    });
  }, [availableStudentPeople, studentPersonSearch]);

  const selectedLaunchOption = useMemo(
    () => availableStudentPeople.find((p) => p.person_id === selectedPersonId.trim()) ?? null,
    [availableStudentPeople, selectedPersonId],
  );

  useEffect(() => {
    if (!mounted) return;
    reloadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  useEffect(() => {
    if (!selectedPersonId) return;
    const selectedPerson = availableStudentPeople.find((p) => p.person_id === selectedPersonId.trim());
    if (!selectedPerson) return;

    if (selectedPerson.student_id) {
      const student = students.find((s) => s.id === selectedPerson.student_id);
      if (student) {
        setBirthDate(student.birth_date ?? "");
        setStudentEmail(student.student_email ?? selectedPerson.email ?? "");
        setStudentPhoto(student.photo_url ?? "");
        setSocialName(student.social_name ?? "");
        setGender(student.gender ?? "");
        setNationality(student.nationality ?? DEFAULT_NATIONALITY);
        setPlaceOfBirth(student.place_of_birth ?? "");
        setEmergencyContactName(student.emergency_contact_name ?? "");
        setEmergencyContactPhone(student.emergency_contact_phone ?? "");
        setBloodType(student.blood_type ?? "");
        setAllergies(student.allergies ?? "");
        setMedications(student.medications ?? "");
        setHealthNotes(student.health_notes ?? "");
        setEnrollmentStatus(student.enrollment_status ?? "");
        setEnrollmentDate(student.enrollment_date ?? "");
        setIsInclusion(
          student.is_inclusion === null
            ? ""
            : student.is_inclusion
              ? "true"
              : "false",
        );
        setInclusionType(student.inclusion_type ?? "");
        setNewStudentClassId(student.class_id ?? "");
        const linkedParentPersonIds = new Set(
          parentPeople
            .filter((p) => (p.parent_student_ids ?? []).includes(student.id))
            .map((p) => p.id),
        );
        const linkedGuardianIds = guardians
          .filter((g) => linkedParentPersonIds.has(g.person_id))
          .map((g) => g.id);
        setSelectedGuardianIds(linkedGuardianIds);
      }
      setError(null);
      return;
    }

    const reg = extractStudentRegistration(selectedPerson.notes);
    const birth = extractStudentBirthDate(selectedPerson.notes);
    setBirthDate(birth ?? "");
    setStudentEmail(selectedPerson.email ?? "");
    setStudentPhoto("");
    setSocialName("");
    setGender("");
    setNationality(DEFAULT_NATIONALITY);
    setPlaceOfBirth("");
    setEmergencyContactName("");
    setEmergencyContactPhone("");
    setBloodType("");
    setAllergies("");
    setMedications("");
    setHealthNotes("");
    setEnrollmentStatus("");
    setEnrollmentDate("");
    setIsInclusion("");
    setInclusionType("");
    setNewStudentClassId("");
    setSelectedGuardianIds([]);
    if (!reg) {
      setError("Este cadastro de aluno não possui matrícula informada no Cadastro Único.");
    } else {
      setError(null);
    }
  }, [selectedPersonId, availableStudentPeople, students, parentPeople, guardians]);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-neutral-50 px-4 py-10">
        <div className="mx-auto max-w-6xl">
          <div className="rounded-2xl bg-white shadow p-6 border border-neutral-200">
            <div className="text-sm text-neutral-600">Carregando...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Alunos</h1>
            <p className="mt-2 text-sm text-neutral-600">
              Cadastro de alunos com vínculo de turma sem tenant na URL.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={reloadAll}
              className="h-10 rounded-xl border border-neutral-300 bg-white px-4 text-sm font-semibold text-neutral-800 hover:bg-neutral-100 disabled:opacity-60"
              disabled={loading || busy}
            >
              Atualizar
            </button>
            <button
              onClick={logout}
              className="h-10 rounded-xl bg-neutral-900 px-4 text-sm font-semibold text-white shadow hover:bg-black"
            >
              Sair
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mt-6 flex flex-col gap-6">
          <div className="order-1 rounded-2xl bg-white shadow p-6 border border-neutral-200">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold tracking-tight">Lista</h2>
                  <p className="mt-1 text-sm text-neutral-600">Clique em um aluno para abrir todos os dados no formulário de edição.</p>
                </div>
                <div className="text-xs text-neutral-500">
                  {loading ? "Carregando..." : `${filteredStudents.length} aluno(s)`}
                </div>
              </div>

              <div className="mt-3">
                <label className="text-xs font-semibold text-neutral-700">Pesquisar aluno</label>
                <input
                  className="mt-2 h-10 w-full rounded-2xl border-2 border-neutral-700 bg-white px-4 text-sm font-semibold text-neutral-950"
                  placeholder="Nome, matrícula ou resp. vinculado"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="mt-4">
                {loading && <div className="text-sm text-neutral-600">Carregando...</div>}

                {!loading && filteredStudents.length === 0 && (
                  <div className="text-sm text-neutral-600">Nenhum aluno encontrado.</div>
                )}

                <div className="mt-4 space-y-2">
                  {filteredStudents.map((s) => {
                    const linkedParents = parentPeople
                      .filter((p) => (p.parent_student_ids ?? []).includes(s.id))
                      .sort((a, b) => a.full_name.localeCompare(b.full_name));
                    const linkedPickup = pickupPeople
                      .filter((p) => (p.pickup_student_ids ?? []).includes(s.id))
                      .sort((a, b) => a.full_name.localeCompare(b.full_name));
                    const isSelected = selectedPersonId === s.person_id;

                    return (
                      <div
                        key={s.id}
                        className={`rounded-2xl border px-3 py-3 transition ${
                          isSelected
                            ? "border-neutral-900 bg-neutral-100"
                            : "border-neutral-200 bg-white hover:bg-neutral-50"
                        }`}
                      >
                        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                          <button
                            type="button"
                            onClick={() => selectStudentForEditing(s.person_id)}
                            className="flex min-w-0 flex-1 items-center gap-3 text-left"
                          >
                            {s.photo_url ? (
                              <Image src={s.photo_url} alt={`Foto de ${s.name}`} width={40} height={40} unoptimized className="h-10 w-10 rounded-full object-cover border border-neutral-300 shrink-0" />
                            ) : (
                              <div className="h-10 w-10 rounded-full border border-dashed border-neutral-300 bg-neutral-50 shrink-0" />
                            )}
                            <div className="grid min-w-0 flex-1 gap-2 md:grid-cols-[minmax(0,2fr)_minmax(150px,0.9fr)_minmax(0,1.4fr)]">
                              <div className="min-w-0">
                                <div className="truncate text-sm font-semibold text-neutral-900">{s.name}</div>
                                <div className="truncate text-xs text-neutral-500">Matrícula: {s.registration}</div>
                              </div>
                              <div className="min-w-0 text-xs text-neutral-600">
                                <div className="truncate">Turma: {classLabel(s.class_id)}</div>
                                <div className="truncate">Situação: {s.enrollment_status || "Não informada"}</div>
                              </div>
                              <div className="min-w-0 text-xs text-neutral-600">
                                <div className="truncate">Resp.: {linkedParents.length ? linkedParents.map((p) => p.full_name).join(", ") : "Nenhum"}</div>
                                <div className="truncate">Busca: {linkedPickup.length ? linkedPickup.map((p) => p.full_name).join(", ") : "Nenhum"}</div>
                              </div>
                            </div>
                          </button>

                          <div className="flex items-center gap-2 md:shrink-0">
                            <button
                              type="button"
                              onClick={() => selectStudentForEditing(s.person_id)}
                              className="rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-100"
                            >
                              Editar
                            </button>
                            <button
                              onClick={() => deleteStudent(s.id)}
                              disabled={busy}
                              className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-60"
                            >
                              Excluir
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 text-xs text-neutral-500">
                  {token ? (
                    <>Token: <span className="font-mono">{token.slice(0, 18)}...</span></>
                  ) : (
                    "Token não encontrado."
                  )}
                </div>
              </div>
          </div>

          <div ref={formCardRef} className="order-2 rounded-2xl bg-white shadow p-6 border border-neutral-200">
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <h2 className="text-lg font-semibold tracking-tight">
                    {selectedLaunchOption?.student_id ? "Editar aluno" : "Lançar Aluno do Cadastro Único"}
                  </h2>
                  <p className="mt-2 text-sm text-neutral-600">
                    Selecione o aluno e complete somente dados específicos para criar ou atualizar o cadastro.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetStudentForm}
                  className="h-10 rounded-xl border border-neutral-300 bg-white px-4 text-sm font-semibold text-neutral-800 hover:bg-neutral-100"
                >
                  Novo aluno
                </button>
              </div>

              <form className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4" onSubmit={createStudent}>
                <div className="md:col-span-2 xl:col-span-4">
                  <label className="text-xs font-semibold text-neutral-700">Cadastro tipo aluno</label>
                  <input
                    className="mt-2 h-10 w-full rounded-2xl border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-900 outline-none focus:ring-4 focus:ring-black/10"
                    value={studentPersonSearch}
                    onChange={(e) => setStudentPersonSearch(e.target.value)}
                    disabled={busy}
                    placeholder="Buscar por nome, e-mail ou matrícula"
                  />
                  <select
                    className="mt-2 h-12 w-full rounded-2xl border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-900 outline-none focus:ring-4 focus:ring-black/10"
                    value={selectedPersonId}
                    onChange={(e) => setSelectedPersonId(e.target.value)}
                    disabled={busy}
                  >
                    <option value="">Selecione o cadastro</option>
                    {filteredAvailableStudentPeople.map((p) => (
                      <option key={p.person_id} value={p.person_id}>
                        {p.full_name} {p.student_id ? "(já lançado)" : "(novo)"}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-xs text-neutral-500">
                    {filteredAvailableStudentPeople.length} resultado(s)
                  </p>
                  {availableStudentPeople.length === 0 && (
                    <p className="mt-1 text-xs text-neutral-600">
                      {studentPeople.length === 0
                        ? "Nenhum cadastro tipo aluno encontrado no Cadastro Único."
                        : "Todos os cadastros tipo aluno já foram lançados na lista de alunos."}
                    </p>
                  )}
                </div>
                <div className="md:col-span-2 xl:col-span-4 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs text-neutral-700">
                  Matrícula do cadastro: {(() => {
                    const selected = availableStudentPeople.find((p) => p.person_id === selectedPersonId);
                    return selected?.student_registration ?? extractStudentRegistration(selected?.notes ?? null) ?? "Não informada no Cadastro Único";
                  })()}
                </div>

                <div>
                  <label className="text-xs font-semibold text-neutral-700">Turma (opcional)</label>
                  <select
                    className="mt-2 h-12 w-full rounded-2xl border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-900 outline-none focus:ring-4 focus:ring-black/10"
                    value={newStudentClassId}
                    onChange={(e) => setNewStudentClassId(e.target.value)}
                    disabled={busy}
                  >
                    <option value="">Sem turma</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.grade} - {c.name} ({c.year})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-neutral-700">Data de nascimento (opcional)</label>
                  <input
                    type="date"
                    className="mt-2 h-12 w-full rounded-2xl border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-900 outline-none focus:ring-4 focus:ring-black/10"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    disabled={busy}
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-neutral-700">E-mail do aluno (opcional)</label>
                  <input
                    className="mt-2 h-12 w-full rounded-2xl border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-900 outline-none focus:ring-4 focus:ring-black/10"
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                    disabled={busy}
                    placeholder="ex: aluno@escola.com"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-neutral-700">Nome social (opcional)</label>
                  <input
                    className="mt-2 h-12 w-full rounded-2xl border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-900 outline-none focus:ring-4 focus:ring-black/10"
                    value={socialName}
                    onChange={(e) => setSocialName(e.target.value)}
                    disabled={busy}
                  />
                </div>

                <div className="md:col-span-2 xl:col-span-4">
                  <label className="text-xs font-semibold text-neutral-700">
                    Resp. vinculados (pais/mães associados no Cadastro Único)
                  </label>
                  <div className="mt-2 min-h-16 rounded-2xl border border-neutral-300 bg-neutral-50 px-3 py-2 text-sm text-neutral-800">
                    {linkedParentsForSelectedStudent.length > 0
                      ? linkedParentsForSelectedStudent
                        .map((p) => `${p.full_name}${p.phone ? ` (${p.phone})` : ""}`)
                        .join(", ")
                      : "Nenhum pai/mãe associado para este aluno no Cadastro Único."}
                  </div>
                </div>

                <div className="md:col-span-2 xl:col-span-4">
                  <label className="text-xs font-semibold text-neutral-700">
                    Autorizados para buscar aluno (Cadastro Único)
                  </label>
                  <div className="mt-2 min-h-16 rounded-2xl border border-neutral-300 bg-neutral-50 px-3 py-2 text-sm text-neutral-800">
                    {linkedPickupForSelectedStudent.length > 0
                      ? linkedPickupForSelectedStudent
                        .map((p) => `${p.full_name}${p.phone ? ` (${p.phone})` : ""}`)
                        .join(", ")
                      : "Nenhuma pessoa autorizada para buscar este aluno no Cadastro Único."}
                  </div>
                </div>

                <div className="xl:col-span-2">
                  <label className="text-xs font-semibold text-neutral-700">Foto do aluno (opcional)</label>
                  <div className="mt-2 flex items-center gap-3">
                    {studentPhoto ? (
                      <Image src={studentPhoto} alt="Foto do aluno" width={56} height={56} unoptimized className="h-14 w-14 rounded-full object-cover border border-neutral-300" />
                    ) : (
                      <div className="h-14 w-14 rounded-full border border-dashed border-neutral-300 bg-neutral-50" />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const dataUrl = await fileToDataUrl(file);
                        setStudentPhoto(dataUrl);
                      }}
                      className="text-xs"
                      disabled={busy}
                    />
                    {studentPhoto && (
                      <button
                        type="button"
                        className="h-9 rounded-lg border border-neutral-300 px-3 text-xs font-semibold text-neutral-700 hover:bg-neutral-100"
                        onClick={() => setStudentPhoto("")}
                        disabled={busy}
                      >
                        Remover foto
                      </button>
                    )}
                  </div>
                </div>

                <div className="md:col-span-2 xl:col-span-2 grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-neutral-700">Gênero (opcional)</label>
                    <select
                      className="mt-2 h-12 w-full rounded-2xl border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-900 outline-none focus:ring-4 focus:ring-black/10"
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      disabled={busy}
                    >
                      {GENDER_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-neutral-700">Nacionalidade (opcional)</label>
                    <input
                      className="mt-2 h-12 w-full rounded-2xl border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-900 outline-none focus:ring-4 focus:ring-black/10"
                      value={nationality}
                      onChange={(e) => setNationality(e.target.value)}
                      disabled={busy}
                      placeholder="ex: brasileira"
                    />
                  </div>
                </div>

                <div className="md:col-span-2 xl:col-span-2 grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-neutral-700">Naturalidade (opcional)</label>
                    <input
                      className="mt-2 h-12 w-full rounded-2xl border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-900 outline-none focus:ring-4 focus:ring-black/10"
                      value={placeOfBirth}
                      onChange={(e) => setPlaceOfBirth(e.target.value)}
                      disabled={busy}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-neutral-700">Tipo sanguíneo (opcional)</label>
                    <input
                      className="mt-2 h-12 w-full rounded-2xl border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-900 outline-none focus:ring-4 focus:ring-black/10"
                      value={bloodType}
                      onChange={(e) => setBloodType(e.target.value)}
                      disabled={busy}
                      placeholder="ex: O+"
                    />
                  </div>
                </div>

                <div className="md:col-span-2 xl:col-span-2 grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-neutral-700">Contato de emergência (nome)</label>
                    <input
                      className="mt-2 h-12 w-full rounded-2xl border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-900 outline-none focus:ring-4 focus:ring-black/10"
                      value={emergencyContactName}
                      onChange={(e) => setEmergencyContactName(e.target.value)}
                      disabled={busy}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-neutral-700">Contato de emergência (telefone)</label>
                    <input
                      className="mt-2 h-12 w-full rounded-2xl border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-900 outline-none focus:ring-4 focus:ring-black/10"
                      value={emergencyContactPhone}
                      onChange={(e) => setEmergencyContactPhone(e.target.value)}
                      disabled={busy}
                    />
                  </div>
                </div>

                <div className="md:col-span-2 xl:col-span-2 grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-neutral-700">Aluno de inclusão?</label>
                    <select
                      className="mt-2 h-12 w-full rounded-2xl border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-900 outline-none focus:ring-4 focus:ring-black/10"
                      value={isInclusion}
                      onChange={(e) => {
                        const value = e.target.value as "" | "true" | "false";
                        setIsInclusion(value);
                        if (value !== "true") setInclusionType("");
                      }}
                      disabled={busy}
                    >
                      <option value="">Não informado</option>
                      <option value="true">Sim</option>
                      <option value="false">Não</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-neutral-700">Tipo de inclusão</label>
                    <input
                      className="mt-2 h-12 w-full rounded-2xl border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-900 outline-none focus:ring-4 focus:ring-black/10"
                      value={inclusionType}
                      onChange={(e) => setInclusionType(e.target.value)}
                      disabled={busy || isInclusion !== "true"}
                      placeholder="Ex: TEA, TDAH, deficiência auditiva"
                    />
                  </div>
                </div>

                <div className="md:col-span-2 xl:col-span-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  <div>
                    <label className="text-xs font-semibold text-neutral-700">Situação da matrícula</label>
                    <select
                      className="mt-2 h-12 w-full rounded-2xl border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-900 outline-none focus:ring-4 focus:ring-black/10"
                      value={enrollmentStatus}
                      onChange={(e) => setEnrollmentStatus(e.target.value)}
                      disabled={busy}
                    >
                      {ENROLLMENT_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-neutral-700">Data de matrícula</label>
                    <input
                      type="date"
                      className="mt-2 h-12 w-full rounded-2xl border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-900 outline-none focus:ring-4 focus:ring-black/10"
                      value={enrollmentDate}
                      onChange={(e) => setEnrollmentDate(e.target.value)}
                      disabled={busy}
                    />
                  </div>
                </div>

                <div className="md:col-span-2 xl:col-span-4 grid gap-4 xl:grid-cols-3">
                  <div>
                    <label className="text-xs font-semibold text-neutral-700">Alergias (opcional)</label>
                    <textarea
                      className="mt-2 min-h-20 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm font-medium text-neutral-900 outline-none focus:ring-4 focus:ring-black/10"
                      value={allergies}
                      onChange={(e) => setAllergies(e.target.value)}
                      disabled={busy}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-neutral-700">Medicamentos (opcional)</label>
                    <textarea
                      className="mt-2 min-h-20 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm font-medium text-neutral-900 outline-none focus:ring-4 focus:ring-black/10"
                      value={medications}
                      onChange={(e) => setMedications(e.target.value)}
                      disabled={busy}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-neutral-700">Observações de saúde (opcional)</label>
                    <textarea
                      className="mt-2 min-h-20 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm font-medium text-neutral-900 outline-none focus:ring-4 focus:ring-black/10"
                      value={healthNotes}
                      onChange={(e) => setHealthNotes(e.target.value)}
                      disabled={busy}
                    />
                  </div>
                </div>

                <button
                  disabled={busy}
                  className="w-full rounded-2xl bg-black px-4 py-3 text-sm font-semibold text-white shadow hover:opacity-90 disabled:opacity-60 md:col-span-2 xl:col-span-4"
                >
                  {busy ? "Salvando..." : "Salvar/Atualizar dados do aluno"}
                </button>
              </form>
          </div>

        </div>
      </div>
    </div>
  );
}

function extractStudentRegistration(notes: string | null): string | null {
  if (!notes) return null;
  const match = notes.match(/Aluno - matr[ií]cula:\s*(.+)/i);
  return match?.[1]?.trim() || null;
}

function extractStudentBirthDate(notes: string | null): string | null {
  if (!notes) return null;
  const match = notes.match(/Aluno - nascimento:\s*(\d{4}-\d{2}-\d{2})/i);
  return match?.[1] ?? null;
}

function normalizePersonOption(p: Person): {
  person_id: string;
  full_name: string;
  email: string | null;
  notes: string | null;
} {
  return {
    person_id: (p.person_id ?? p.id ?? "").trim(),
    full_name: p.full_name,
    email: p.email,
    notes: p.notes,
  };
}

function isStudentLikePerson(p: Person): boolean {
  const roles = p.role_codes ?? [];
  if (p.person_type === "student") return true;
  if (roles.includes("student")) return true;
  const notes = p.notes ?? "";
  if (/Aluno - matr[ií]cula:/i.test(notes)) return true;
  return false;
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Falha ao ler arquivo de imagem"));
    reader.readAsDataURL(file);
  });
}
