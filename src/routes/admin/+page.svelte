<script lang="ts">
  import { onMount } from 'svelte';

  let companies: any[] = $state([]);
  let licenses: any[] = $state([]);
  let companyRows: any[] = $state([]);
  let loading = $state(true);
  let error = $state('');
  let successMessage = $state('');

  // Form states
  let newCompanyName = $state('');
  let newCompanyFrequency: 'monthly' | 'yearly' = $state('monthly');

  async function fetchData() {
    try {
      loading = true;
      error = '';
      const res = await fetch('/api/admin/licenses');
      const data = await res.json();

      if (res.ok) {
        companies = data.companies || [];
        licenses = data.licenses || [];
        
        console.log("📊 Raw API data:", { companies: companies.length, licenses: licenses.length })
        console.log("📊 First license sample:", licenses[0])
        
        companyRows = companies.map((company) => {
          const companyLicenses = licenses.filter((license) => license.company_id === company.id);
          console.log(`📊 Company ${company.company} has ${companyLicenses.length} licenses:`, companyLicenses)
          return {
            ...company,
            licenses: companyLicenses,
            hasActiveLicense: companyLicenses.some((license) => license.status === 'active')
          };
        });
        
        console.log("📊 CompanyRows created:", companyRows)
      } else {
        error = data.error || 'Failed to fetch data';
      }
    } catch (err) {
      error = 'Network error: ' + (err instanceof Error ? err.message : 'Unknown error');
    } finally {
      loading = false;
    }
  }

  async function createCompany() {
    if (!newCompanyName.trim()) {
      error = 'Company name is required';
      return;
    }

    try {
      error = '';
      successMessage = '';
      const res = await fetch('/api/admin/licenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'createCompany',
          company: newCompanyName,
          frequency: newCompanyFrequency
        })
      });

      const data = await res.json();

      if (res.ok) {
        successMessage = data.message || 'Company created successfully!';
        newCompanyName = '';
        newCompanyFrequency = 'monthly';
        await fetchData(); // Refresh data
      } else {
        error = data.error || 'Failed to create company';
      }
    } catch (err) {
      error = 'Network error: ' + (err instanceof Error ? err.message : 'Unknown error');
    }
  }

  function hasActiveLicense(companyId: number) {
    return companyRows.find((row) => row.id === companyId)?.hasActiveLicense ?? false;
  }

  async function generateLicense(companyId: number) {
    if (hasActiveLicense(companyId)) {
      error = 'Company already has an active license';
      successMessage = '';
      return;
    }

    try {
      error = '';
      successMessage = '';
      const res = await fetch('/api/admin/licenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate',
          companyId
        })
      });

      const data = await res.json();

      if (res.ok) {
        successMessage = data.message || 'License generated successfully!';
        await fetchData(); // Refresh data
      } else {
        error = data.error || 'Failed to generate license';
      }
    } catch (err) {
      error = 'Network error: ' + (err instanceof Error ? err.message : 'Unknown error');
    }
  }

  async function revokeLicense(licenseId: number, licenseCode: string) {
    console.log("🎯 Frontend revokeLicense called with:", { licenseId, licenseCode })
    
    if (!licenseId && !licenseCode) {
      error = 'License ID or Code is missing!';
      return;
    }
    
    if (!confirm(`Are you sure you want to revoke license: ${licenseCode}?`)) {
      return;
    }

    try {
      error = '';
      successMessage = '';
      
      const payload = {
        action: 'revoke',
        licenseId,
        licenseCode
      };
      
      console.log("📤 Sending revoke request:", payload)
      
      const res = await fetch('/api/admin/licenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok) {
        successMessage = data.message || 'License revoked successfully!';
        await fetchData(); // Refresh data
      } else {
        error = data.error || 'Failed to revoke license';
      }
    } catch (err) {
      error = 'Network error: ' + (err instanceof Error ? err.message : 'Unknown error');
    }
  }

  onMount(() => {
    fetchData();
  });
</script>

<div class="min-h-screen bg-gray-50 p-8">
  <div class="max-w-7xl mx-auto">
    <h1 class="text-3xl font-bold text-gray-900 mb-8">License Management Dashboard</h1>

    {#if error}
      <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
        <strong>Error:</strong> {error}
      </div>
    {/if}

    {#if successMessage}
      <div class="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mb-4">
        <strong>Success:</strong> {successMessage}
      </div>
    {/if}

    <!-- Create Company Form -->
    <div class="bg-white rounded-lg shadow p-6 mb-8">
      <h2 class="text-xl font-semibold mb-4">Create New Company</h2>
      <form onsubmit={(e) => { e.preventDefault(); createCompany(); }} class="flex gap-4">
        <input
          type="text"
          bind:value={newCompanyName}
          placeholder="Company Name"
          class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <select
          bind:value={newCompanyFrequency}
          class="w-40 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
        </select>
        <button
          type="submit"
          class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
        >
          Create Company
        </button>
      </form>
      <p class="text-sm text-gray-500 mt-2">
        Note: A license will be automatically generated when you create a company.
      </p>
    </div>

    <!-- Companies & Licenses List -->
    {#if loading}
      <div class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent"></div>
        <p class="mt-2 text-gray-600">Loading...</p>
      </div>
    {:else}
      <div class="space-y-6">
        {#each companyRows as company}
          <div class="bg-white rounded-lg shadow overflow-hidden">
            <div class="bg-gray-100 px-6 py-4 border-b border-gray-200">
              <div class="flex justify-between items-center">
                <div>
                  <h3 class="text-lg font-semibold text-gray-900">{company.company}</h3>
                  <p class="text-sm text-gray-600">
                    Frequency: {company.frekuensi} | Status: 
                    <span class={company.status === 'active' ? 'text-green-600' : 'text-red-600'}>
                      {company.status.toUpperCase()}
                    </span>
                  </p>
                </div>
                <button
                  onclick={() => generateLicense(company.id)}
                  class={`px-4 py-2 rounded-lg text-sm font-medium ${company.hasActiveLicense ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-green-600 text-white hover:bg-green-700'}`}
                  disabled={company.hasActiveLicense}
                  title={company.hasActiveLicense ? 'Company already has an active license' : 'Generate a new license'}
                >
                  + Generate License
                </button>
              </div>
            </div>

            <div class="p-6">
              {#if company.licenses.length === 0}
                <p class="text-gray-500 text-sm">No licenses found for this company.</p>
              {:else}
                <div class="overflow-x-auto">
                  <table class="min-w-full divide-y divide-gray-200">
                    <thead>
                      <tr>
                        <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">License Code</th>
                        <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
                        <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Activated</th>
                        <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">IP Address</th>
                        <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-200">
                      {#each company.licenses as license}
                        <tr class={license.status === 'revoked' ? 'bg-red-50' : ''}>
                          <td class="px-4 py-3 text-sm font-mono text-gray-900">{license.codes || 'N/A'}</td>
                          <td class="px-4 py-3 text-sm">
                            {#if license.status === 'active'}
                              <span class="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                                ACTIVE
                              </span>
                            {:else}
                              <span class="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                                REVOKED
                              </span>
                            {/if}
                          </td>
                          <td class="px-4 py-3 text-sm text-gray-600">
                            {new Date(license.date_created).toLocaleDateString()}
                          </td>
                          <td class="px-4 py-3 text-sm text-gray-600">
                            {license.date_activated ? new Date(license.date_activated).toLocaleDateString() : '-'}
                          </td>
                          <td class="px-4 py-3 text-sm text-gray-600 font-mono">
                            {license.ip_v4 || '-'}
                          </td>
                          <td class="px-4 py-3 text-sm">
                            {#if license.status === 'active'}
                              <button
                                onclick={() => {
                                  console.log("🔴 Revoke button clicked for license:", license)
                                  console.log("🔴 license.id:", license.id, "license.codes:", license.codes)
                                  revokeLicense(license.id, license.codes)
                                }}
                                class="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-xs font-medium"
                              >
                                Revoke
                              </button>
                            {:else}
                              <span class="text-gray-400 text-xs">Already Revoked</span>
                            {/if}
                          </td>
                        </tr>
                      {/each}
                    </tbody>
                  </table>
                </div>
              {/if}
            </div>
          </div>
        {/each}

        {#if companies.length === 0}
          <div class="text-center py-12 bg-white rounded-lg shadow">
            <p class="text-gray-500">No companies found. Create your first company above!</p>
          </div>
        {/if}
      </div>
    {/if}
  </div>
</div>
