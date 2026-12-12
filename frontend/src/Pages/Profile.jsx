
import { useState, useEffect } from "react";
import {
  User,
  GraduationCap,
  Code,
  Briefcase,
  MapPin,
  Link2,
  Save,
} from "lucide-react";

import useAuth from "../hooks/useAuth";
import {
  getProfile,
  updateProfile,
} from "../services/profileService";

const initialProfile = {
  name: "",
  email: "",
  college: "",
  degree: "",
  graduation_year: 2027,
  phone: "",
  department: "",
  cgpa: "",
  tenth_percentage: "",
  twelfth_percentage: "",
  experience_years: 0,
  skills: [],
  target_roles: [],
  preferred_locations: [],
  work_modes: [],
  experience_type: "Fresher",
  expected_salary_min: "",
  expected_salary_max: "",
  github_url: "",
  linkedin_url: "",
  portfolio_url: "",
  availability: "",
  bio: "",
};

const roles = [
  "Graduate Engineer Trainee",
  "Associate Software Engineer",
  "Programmer Analyst",
  "IT Support Engineer",
  "Technical Support Engineer",
  "Service Desk Analyst",
  "NOC Engineer",
  "Linux Engineer",
  "Linux Support Engineer",
  "System Administrator",
  "Infrastructure Support Engineer",
  "Cloud Support Engineer",
  "AWS Cloud Support Associate",
  "Associate Cloud Engineer",
  "Junior Cloud Engineer",
  "DevOps Trainee",
  "Junior DevOps Engineer",
  "Production Support Engineer",
];

const locations = [
  "Chennai",
  "Hyderabad",
  "Bengaluru",
  "Pune",
  "Mumbai",
  "Coimbatore",
  "Delhi NCR",
  "All India",
];

const skillsList = [
  "Python",
  "Java",
  "C",
  "SQL",
  "Linux",
  "Bash",
  "Networking",
  "Git",
  "GitHub",
  "AWS",
  "Azure",
  "Docker",
  "Kubernetes",
  "Terraform",
  "Ansible",
  "Jenkins",
  "GitHub Actions",
  "FastAPI",
  "React",
  "PostgreSQL",
  "Prometheus",
  "Grafana",
];

function Section({ title, icon: Icon, children }) {
  return (
    <section className="bg-slate-900 border border-slate-800 rounded-xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <Icon className="text-blue-400" size={24} />
        <h2 className="text-xl font-semibold">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  disabled = false,
  required = false,
  min,
  max,
}) {
  return (
    <label className="block">
      <span className="text-sm text-slate-300">
        {label}
      </span>

      <input
        type={type}
        name={name}
        value={value ?? ""}
        onChange={onChange}
        disabled={disabled}
        required={required}
        min={min}
        max={max}
        step={type === "number" ? "any" : undefined}
        className="w-full mt-2 bg-slate-800 border border-slate-700 rounded-lg p-3 outline-none focus:border-blue-500 disabled:opacity-60"
      />
    </label>
  );
}

function Options({ options, selected, onToggle }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onToggle(option)}
          className={`px-4 py-2 rounded-lg text-sm border ${
            selected.includes(option)
              ? "bg-blue-600 border-blue-500 text-white"
              : "bg-slate-800 border-slate-700 text-slate-300"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

export default function Profile() {
  const { token } = useAuth();

  const [form, setForm] = useState(initialProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [customSkill, setCustomSkill] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await getProfile(token);

        if (active) {
          setForm({
            ...initialProfile,
            ...data,
          });
        }
      } catch {
        if (active) {
          setError("Unable to load profile.");
          setLoadFailed(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [token]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function toggleOption(field, option) {
    setForm((previous) => {
      const values = previous[field] || [];

      return {
        ...previous,
        [field]: values.includes(option)
          ? values.filter((item) => item !== option)
          : [...values, option],
      };
    });
  }

  function addSkill() {
    const skill = customSkill.trim();

    if (skill && !form.skills.includes(skill)) {
      setForm((previous) => ({
        ...previous,
        skills: [...previous.skills, skill],
      }));
    }

    setCustomSkill("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    const payload = {};

    for (const key of Object.keys(initialProfile)) {
      if (key !== "email") {
        payload[key] = form[key];
      }
    }

    payload.graduation_year = Number(form.graduation_year);

    for (const key of [
      "cgpa",
      "tenth_percentage",
      "twelfth_percentage",
      "expected_salary_min",
      "expected_salary_max",
    ]) {
      payload[key] =
        form[key] === "" || form[key] == null
          ? null
          : Number(form[key]);
    }

    payload.experience_years = Number(form.experience_years || 0);

    try {
      const data = await updateProfile(payload, token);

      setForm({
        ...initialProfile,
        ...data,
      });

      setMessage("Profile saved successfully!");
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
          ? detail.map((item) => item.msg).join("; ")
          : "Unable to save profile."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p>Loading your profile...</p>;
  }

  if (loadFailed) {
    return (
      <div className="text-red-400">
        {error}
        <button
          onClick={() => window.location.reload()}
          className="ml-4 bg-blue-600 text-white px-4 py-2 rounded-lg"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      <div>
        <h1 className="text-3xl font-bold">
          My Profile
        </h1>

        <p className="text-slate-400 mt-2">
          Manage your education, skills and career preferences.
        </p>
      </div>

      {error && (
        <div className="bg-red-950 text-red-300 p-4 rounded-lg">
          {error}
        </div>
      )}

      {message && (
        <div className="bg-green-950 text-green-300 p-4 rounded-lg">
          {message}
        </div>
      )}

      <Section title="Personal Information" icon={User}>

        <div className="grid md:grid-cols-2 gap-5">

          <Field label="Full Name" name="name"
            value={form.name} onChange={handleChange}
            required />

          <Field label="Email" name="email"
            value={form.email} disabled />

          <Field label="Phone Number" name="phone"
            value={form.phone} onChange={handleChange} />

        </div>

        <label className="block mt-5">
          <span className="text-sm text-slate-300">
            Professional Summary
          </span>

          <textarea
            name="bio"
            value={form.bio ?? ""}
            onChange={handleChange}
            rows={4}
            maxLength={2000}
            className="w-full mt-2 bg-slate-800 border border-slate-700 p-3 rounded-lg"
          />
        </label>

      </Section>

      <Section title="Education" icon={GraduationCap}>

        <div className="grid md:grid-cols-2 gap-5">

          <Field label="College" name="college"
            value={form.college} onChange={handleChange}
            required />

          <Field label="Degree" name="degree"
            value={form.degree} onChange={handleChange}
            required />

          <Field label="Department" name="department"
            value={form.department} onChange={handleChange} />

          <Field label="Graduation Year" name="graduation_year"
            type="number" value={form.graduation_year}
            onChange={handleChange} required />

          <Field label="CGPA (out of 10)" name="cgpa"
            type="number" value={form.cgpa}
            min={0} max={10} onChange={handleChange} />

          <Field label="10th Percentage" name="tenth_percentage"
            type="number" min={0} max={100}
            value={form.tenth_percentage} onChange={handleChange} />

          <Field label="12th Percentage" name="twelfth_percentage"
            type="number" min={0} max={100}
            value={form.twelfth_percentage} onChange={handleChange} />

        </div>

      </Section>

      <Section title="Technical Skills" icon={Code}>

        <Options
          options={[...new Set([...skillsList, ...form.skills])]}
          selected={form.skills}
          onToggle={(value) => toggleOption("skills", value)}
        />

        <div className="flex gap-3 mt-5">
          <input
            value={customSkill}
            onChange={(e) => setCustomSkill(e.target.value)}
            placeholder="Add another skill"
            className="flex-1 min-w-0 bg-slate-800 p-3 rounded-lg"
          />

          <button
            type="button"
            onClick={addSkill}
            className="bg-blue-600 px-5 rounded-lg"
          >
            Add
          </button>
        </div>

      </Section>

      <Section title="Target Job Roles" icon={Briefcase}>

        <Options
          options={roles}
          selected={form.target_roles}
          onToggle={(value) =>
            toggleOption("target_roles", value)
          }
        />

      </Section>

      <Section title="Location and Working Mode" icon={MapPin}>

        <h3 className="mb-3 text-slate-300">
          Preferred Locations
        </h3>

        <Options
          options={locations}
          selected={form.preferred_locations}
          onToggle={(value) =>
            toggleOption("preferred_locations", value)
          }
        />

        <h3 className="mt-6 mb-3 text-slate-300">
          Working Mode
        </h3>

        <Options
          options={["Remote", "Hybrid", "On-site"]}
          selected={form.work_modes}
          onToggle={(value) =>
            toggleOption("work_modes", value)
          }
        />

      </Section>

      <Section title="Career Preferences" icon={Briefcase}>

        <div className="grid md:grid-cols-2 gap-5">

          <label>
            <span className="text-sm text-slate-300">
              Experience
            </span>

            <select
              name="experience_type"
              value={form.experience_type}
              onChange={handleChange}
              className="w-full mt-2 bg-slate-800 p-3 rounded-lg"
            >
              <option>Fresher</option>
              <option>Internship Experience</option>
            </select>
          </label>

          <Field label="Experience in Years" name="experience_years"
            type="number" min={0}
            value={form.experience_years} onChange={handleChange} />

          <Field label="Availability" name="availability"
            value={form.availability}
            onChange={handleChange} />

          <Field label="Minimum Salary (LPA)"
            name="expected_salary_min" type="number"
            value={form.expected_salary_min}
            onChange={handleChange} />

          <Field label="Maximum Salary (LPA)"
            name="expected_salary_max" type="number"
            value={form.expected_salary_max}
            onChange={handleChange} />

        </div>

      </Section>

      <Section title="Professional Links" icon={Link2}>

        <div className="grid md:grid-cols-2 gap-5">

          <Field label="GitHub URL" name="github_url"
            value={form.github_url}
            onChange={handleChange} />

          <Field label="LinkedIn URL" name="linkedin_url"
            value={form.linkedin_url}
            onChange={handleChange} />

          <Field label="Portfolio URL" name="portfolio_url"
            value={form.portfolio_url}
            onChange={handleChange} />

        </div>

      </Section>

      <button
        type="submit"
        disabled={saving}
        className="flex items-center gap-3 bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg disabled:opacity-50"
      >
        <Save size={20} />

        {saving ? "Saving..." : "Save Profile"}
      </button>

    </form>
  );
}
