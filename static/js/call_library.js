class CallLibrary {
    constructor() {
        this.calls = [];
        this.filteredCalls = [];
        this.init();
    }

    async init() {
        await this.loadCalls();
        this.setupEventListeners();
    }

    async loadCalls() {
        try {
            const response = await fetch('/api/calls/', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('access_token')}`
                }
            });

            if (response.ok) {
                this.calls = await response.json();
                this.filteredCalls = [...this.calls];
                this.renderCalls();
            }
        } catch (error) {
            console.error('Error loading calls:', error);
            showToast('Error loading calls', 'error');
        } finally {
            document.getElementById('loading-state').style.display = 'none';
        }
    }

    renderCalls() {
        const tbody = document.getElementById('calls-table-body');
        
        if (this.filteredCalls.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" class="px-6 py-8 text-center text-gray-500">
                        No calls found. Upload your first call to get started!
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = this.filteredCalls.map(call => `
            <tr class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                        <div class="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <i class="fas fa-phone text-blue-600"></i>
                        </div>
                        <div class="ml-4">
                            <div class="text-sm font-medium text-gray-900">${call.title}</div>
                            <div class="text-sm text-gray-500">${Math.round(call.duration || 0)}s</div>
                        </div>
                    </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full
                        ${this.getStatusClass(call.status)}">
                        ${call.status}
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${call.analysis ? `
                        <div class="flex items-center">
                            <div class="w-16 bg-gray-200 rounded-full h-2 mr-2">
                                <div class="bg-green-600 h-2 rounded-full" 
                                     style="width: ${call.analysis.overall_score}%"></div>
                            </div>
                            <span>${Math.round(call.analysis.overall_score)}%</span>
                        </div>
                    ` : '--'}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${new Date(call.created_at).toLocaleDateString()}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <a href="/calls/${call.id}/" class="text-blue-600 hover:text-blue-900 mr-3">
                        <i class="fas fa-eye mr-1"></i>View
                    </a>
                    <button onclick="callLibrary.deleteCall(${call.id})" 
                            class="text-red-600 hover:text-red-900">
                        <i class="fas fa-trash mr-1"></i>Delete
                    </button>
                </td>
            </tr>
        `).join('');
    }

    getStatusClass(status) {
        const classes = {
            'uploaded': 'bg-gray-100 text-gray-800',
            'processing': 'bg-yellow-100 text-yellow-800',
            'transcribed': 'bg-blue-100 text-blue-800',
            'analyzed': 'bg-green-100 text-green-800',
            'failed': 'bg-red-100 text-red-800'
        };
        return classes[status] || 'bg-gray-100 text-gray-800';
    }

    setupEventListeners() {
        const statusFilter = document.getElementById('status-filter');
        const searchInput = document.getElementById('search-input');

        statusFilter.addEventListener('change', () => {
            this.filterCalls();
        });

        searchInput.addEventListener('input', () => {
            this.filterCalls();
        });
    }

    filterCalls() {
        const statusFilter = document.getElementById('status-filter');
        const searchInput = document.getElementById('search-input');
        
        const status = statusFilter.value;
        const searchTerm = searchInput.value.toLowerCase();

        this.filteredCalls = this.calls.filter(call => {
            const matchesStatus = !status || call.status === status;
            const matchesSearch = !searchTerm || 
                call.title.toLowerCase().includes(searchTerm);
            
            return matchesStatus && matchesSearch;
        });

        this.renderCalls();
    }

    async deleteCall(callId) {
        if (!confirm('Are you sure you want to delete this call?')) {
            return;
        }

        try {
            const response = await fetch(`/api/calls/${callId}/delete/`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
                    'X-CSRFToken': CSRF_TOKEN
                }
            });

            if (response.ok) {
                showToast('Call deleted successfully', 'success');
                await this.loadCalls();
            } else {
                throw new Error('Delete failed');
            }
        } catch (error) {
            console.error('Error deleting call:', error);
            showToast('Error deleting call', 'error');
        }
    }
}

// Initialize call library
const callLibrary = new CallLibrary();