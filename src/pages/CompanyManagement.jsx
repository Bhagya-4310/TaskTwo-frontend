import React, { useState, useEffect } from "react";
import Filters from "../components/Filters";
import CompanyCard from "../components/CompanyCard";
import CompanyTable from "../components/CompanyTable";
import Pagination from "../components/Pagination";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import api from "../api/api";
import { FiHome } from "react-icons/fi";

const CompanyManagement = () => {
  const [companies, setCompanies] = useState([]);
  const [filteredCompanies, setFilteredCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState("all");
  const [selectedLocation, setSelectedLocation] = useState("all");

  const [sortField, setSortField] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const [viewMode, setViewMode] = useState("card");

  // Fetch Companies from Backend
  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        setLoading(true);
        const res = await api.get("/companies");
        setCompanies(res.data.data || res.data);
        setFilteredCompanies(res.data.data || res.data);
      } catch (err) {
        setError("Failed to load companies.");
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, []);

  const industries = ["all", ...new Set(companies.map((c) => c.industry))];
  const locations = ["all", ...new Set(companies.map((c) => c.location))];

  // Filter + Sort Logic
  useEffect(() => {
    let result = [...companies];

    if (searchTerm) {
      result = result.filter((c) =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedIndustry !== "all") {
      result = result.filter((c) => c.industry === selectedIndustry);
    }

    if (selectedLocation !== "all") {
      result = result.filter((c) => c.location === selectedLocation);
    }

    result.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (typeof aVal === "string") {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }

      return sortOrder === "asc"
        ? aVal > bVal
          ? 1
          : -1
        : aVal < bVal
        ? 1
        : -1;
    });

    setFilteredCompanies(result);
    setCurrentPage(1);
  }, [
    searchTerm,
    selectedIndustry,
    selectedLocation,
    sortField,
    sortOrder,
    companies,
  ]);

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const currentCompanies = filteredCompanies.slice(
    indexOfLastItem - itemsPerPage,
    indexOfLastItem
  );
  const totalPages = Math.ceil(filteredCompanies.length / itemsPerPage);

  if (loading) return <Loader />;
  if (error) return <ErrorMessage error={error} />;

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Company Directory</h1>
          <p className="text-gray-600">
            Browse and filter through our company database
          </p>
        </div>

        <Filters
          industries={industries}
          locations={locations}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          selectedIndustry={selectedIndustry}
          setSelectedIndustry={setSelectedIndustry}
          selectedLocation={selectedLocation}
          setSelectedLocation={setSelectedLocation}
          sortField={sortField}
          setSortField={setSortField}
          sortOrder={sortOrder}
          setSortOrder={setSortOrder}
          viewMode={viewMode}
          setViewMode={setViewMode}
          paginationInfo={{
            start: indexOfLastItem - itemsPerPage + 1,
            end: Math.min(indexOfLastItem, filteredCompanies.length),
            total: filteredCompanies.length,
          }}
        />

        {filteredCompanies.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <FiHome className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl text-gray-800">No companies found</h3>
            <p className="text-gray-600">Try adjusting your filters</p>
          </div>
        ) : viewMode === "card" ? (
          <CompanyCard companies={currentCompanies} />
        ) : (
          <CompanyTable companies={currentCompanies} />
        )}

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          setCurrentPage={setCurrentPage}
        />
      </div>
    </div>
  );
};

export default CompanyManagement;