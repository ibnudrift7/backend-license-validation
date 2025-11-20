<script lang="ts">
  import { onMount } from 'svelte';
  import { Button } from '$lib/components/ui/button';
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/card';
  import { Input } from '$lib/components/ui/input';
  import { Badge } from '$lib/components/ui/badge';

  let selectedTab = $state('validate');
  let licenses: any[] = $state([]);
  let companies: any[] = $state([]);
  let loading = $state(false);

  // Validation form
  let licenseInput = $state('');
  let validationResult: any = $state(null);
  let validationError = $state('');

  // Generate form
  let selectedCompany = $state('');
  let newCompanyName = $state('');
  let showNewCompanyForm = $state(false);

  onMount(async () => {
    await fetchLicenses();
  });

  async function fetchLicenses() {
    try {
      const res = await fetch('/api/admin/licenses');
      const data = await res.json();
      licenses = data.licenses || [];
      companies = data.companies || [];
    } catch (error) {
      console.error('Error fetching licenses:', error);
    }
  }

  async function handleValidate() {
    validationError = '';
    validationResult = null;
    
    if (!licenseInput.trim()) {
      validationError = 'Please enter a license code';
      return;
    }

    loading = true;
    try {
      const res = await fetch('/api/license/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          license: licenseInput.trim(),
          ipAddress: 'HOSPITAL_IP'
        })
      });
      const data = await res.json();
      validationResult = data;
      if (data.valid) {
        licenseInput = '';
      }
    } catch (error) {
      validationError = 'Error validating license';
    } finally {
      loading = false;
    }
  }

  async function handleGenerateLicense() {
    if (!selectedCompany) {
      alert('Please select a company');
      return;
    }

    loading = true;
    try {
      const res = await fetch('/api/admin/licenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action: 'generate',
          companyId: parseInt(selectedCompany)
        })
      });
      const data = await res.json();
      if (data.success) {
        await fetchLicenses();
        alert('License generated successfully');
      }
    } catch (error) {
      alert('Error generating license');
    } finally {
      loading = false;
    }
  }

  async function handleCreateCompany() {
    if (!newCompanyName.trim()) {
      alert('Please enter a company name');
      return;
    }

    loading = true;
    try {
      const res = await fetch('/api/admin/licenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action: 'createCompany',
          company: newCompanyName.trim()
        })
      });
      const data = await res.json();
      if (data.success) {
        await fetchLicenses();
        newCompanyName = '';
        showNewCompanyForm = false;
        alert('Company created successfully');
      }
    } catch (error) {
      alert('Error creating company');
    } finally {
      loading = false;
    }
  }

  async function handleRevoke(licenseId: number) {
    if (!confirm('Are you sure you want to revoke this license?')) return;

    try {
      const res = await fetch('/api/admin/licenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action: 'revoke',
          companyId: licenseId
        })
      });
      const data = await res.json();
      if (data.success) {
        await fetchLicenses();
      }
    } catch (error) {
      alert('Error revoking license');
    }
  }
</script>

<div class="min-h-screen bg-background p-4 md:p-8">
  <div class="mx-auto max-w-6xl">
    <!-- Header -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-foreground">License Management System</h1>
      <p class="mt-2 text-muted-foreground">Manage and validate license codes for hospital deployments</p>
    </div>

    <!-- Tabs -->
    <div class="mb-8 flex gap-2 border-b border-border">
      <button
        onclick={() => (selectedTab = 'validate')}
        class="{selectedTab === 'validate'
          ? 'border-b-2 border-primary text-foreground'
          : 'text-muted-foreground hover:text-foreground'} px-4 py-2 font-medium transition"
      >
        Validate License
      </button>
      <button
        onclick={() => (selectedTab = 'manage')}
        class="{selectedTab === 'manage'
          ? 'border-b-2 border-primary text-foreground'
          : 'text-muted-foreground hover:text-foreground'} px-4 py-2 font-medium transition"
      >
        Manage Licenses
      </button>
    </div>

    <!-- Validate Tab -->
    {#if selectedTab === 'validate'}
      <div class="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Validate License Code</CardTitle>
            <CardDescription>Check if a license is valid and active</CardDescription>
          </CardHeader>
          <CardContent>
            <div class="flex gap-3">
              <Input
                bind:value={licenseInput}
                placeholder="Enter 64-character license code..."
                disabled={loading}
              />
              <Button onclick={handleValidate} disabled={loading}>
                {loading ? 'Validating...' : 'Validate'}
              </Button>
            </div>

            {#if validationError}
              <div class="mt-4 rounded-md border border-destructive bg-destructive/10 p-3">
                <p class="text-sm text-destructive">{validationError}</p>
              </div>
            {/if}

            {#if validationResult}
              <div class="mt-4 rounded-md border p-4 {validationResult.valid ? 'border-green-200 bg-green-50' : 'border-destructive bg-destructive/10'}">
                <div class="flex items-start justify-between">
                  <div>
                    <p class="font-semibold {validationResult.valid ? 'text-green-900' : 'text-destructive'}">
                      {validationResult.message}
                    </p>
                    {#if validationResult.valid && validationResult.license}
                      <div class="mt-2 space-y-1 text-sm {validationResult.valid ? 'text-green-800' : 'text-destructive/80'}">
                        <p><strong>Company:</strong> {validationResult.license.company}</p>
                        <p><strong>Frequency:</strong> {validationResult.license.frequency}</p>
                        <p><strong>Created:</strong> {new Date(validationResult.license.createdAt).toLocaleDateString()}</p>
                      </div>
                    {/if}
                  </div>
                  <Badge class={validationResult.valid ? 'bg-green-600' : 'bg-destructive'}>
                    {validationResult.valid ? 'Valid' : 'Invalid'}
                  </Badge>
                </div>
              </div>
            {/if}
          </CardContent>
        </Card>
      </div>
    {/if}

    <!-- Manage Tab -->
    {#if selectedTab === 'manage'}
      <div class="grid gap-6">
        <!-- Generate License -->
        <Card>
          <CardHeader>
            <CardTitle>Generate New License</CardTitle>
            <CardDescription>Create a new license code for a hospital</CardDescription>
          </CardHeader>
          <CardContent class="space-y-4">
            {#if showNewCompanyForm}
              <div class="flex gap-3">
                <Input
                  bind:value={newCompanyName}
                  placeholder="Enter company name..."
                  disabled={loading}
                />
                <Button onclick={handleCreateCompany} disabled={loading}>
                  {loading ? 'Creating...' : 'Create'}
                </Button>
                <Button variant="outline" onclick={() => (showNewCompanyForm = false)}>
                  Cancel
                </Button>
              </div>
            {:else}
              <div class="flex gap-3">
                <select
                  bind:value={selectedCompany}
                  class="flex h-10 flex-1 rounded-md border border-input bg-background px-3 py-2 text-base"
                  disabled={loading}
                >
                  <option value="">Select a company...</option>
                  {#each companies as company (company.id)}
                    <option value={company.id}>{company.company}</option>
                  {/each}
                </select>
                <Button onclick={handleGenerateLicense} disabled={loading || !selectedCompany}>
                  {loading ? 'Generating...' : 'Generate'}
                </Button>
                <Button variant="outline" onclick={() => (showNewCompanyForm = true)}>
                  + New Company
                </Button>
              </div>
            {/if}
          </CardContent>
        </Card>

        <!-- Licenses List -->
        <Card>
          <CardHeader>
            <CardTitle>All Licenses</CardTitle>
            <CardDescription>Total: {licenses.length} licenses</CardDescription>
          </CardHeader>
          <CardContent>
            <div class="overflow-x-auto">
              <table class="w-full text-sm">
                <thead class="border-b border-border">
                  <tr>
                    <th class="py-2 text-left font-semibold">License Code</th>
                    <th class="py-2 text-left font-semibold">Company</th>
                    <th class="py-2 text-left font-semibold">Status</th>
                    <th class="py-2 text-left font-semibold">Created</th>
                    <th class="py-2 text-left font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {#each licenses as license (license.id)}
                    <tr class="border-b border-border hover:bg-muted/50">
                      <td class="py-3 font-mono text-xs">{license.codes.slice(0, 16)}...</td>
                      <td class="py-3">{license.company}</td>
                      <td class="py-3">
                        <Badge class={license.status === 'active' ? 'bg-green-600' : 'bg-destructive'}>
                          {license.status}
                        </Badge>
                      </td>
                      <td class="py-3">{new Date(license.date_created).toLocaleDateString()}</td>
                      <td class="py-3">
                        {#if license.status === 'active'}
                          <Button
                            variant="outline"
                            size="sm"
                            onclick={() => handleRevoke(license.id)}
                            disabled={loading}
                          >
                            Revoke
                          </Button>
                        {/if}
                      </td>
                    </tr>
                  {/each}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    {/if}
  </div>
</div>
