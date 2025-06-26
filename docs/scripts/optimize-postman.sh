#!/bin/bash

# ----------------------------------------
# 📋 Postman Collection Optimizer
# ----------------------------------------

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
POSTMAN_DIR="docs/postman"
COLLECTION_FILE="$POSTMAN_DIR/cosmo-api.postman_collection.json"
OPTIMIZED_FILE="$POSTMAN_DIR/cosmo-api-optimized.postman_collection.json"

# Helper functions
print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check if jq is installed
check_jq() {
    if ! command -v jq >/dev/null 2>&1; then
        print_error "jq is required but not installed"
        print_info "Install with: sudo apt-get install jq (Ubuntu/Debian) or brew install jq (macOS)"
        exit 1
    fi
}

# Check if Node.js is available for processing
check_node() {
    if ! command -v node >/dev/null 2>&1; then
        print_error "Node.js is required but not installed"
        exit 1
    fi
}

# Create the Node.js script for processing the collection
create_processor_script() {
    cat > /tmp/postman-optimizer.js << 'EOF'
const fs = require('fs');

function optimizePostmanCollection(inputFile, outputFile) {
    try {
        const collection = JSON.parse(fs.readFileSync(inputFile, 'utf8'));
        
        // Function to clean up request names and organize structure
        function processItem(item) {
            if (item.item && Array.isArray(item.item)) {
                // This is a folder, process its items
                const newItems = [];
                
                for (const subItem of item.item) {
                    if (subItem.item && Array.isArray(subItem.item) && subItem.item.length === 1 && subItem.item[0].request) {
                        // This is an intermediate folder with a single request - flatten it
                        const request = subItem.item[0];
                        // Use the intermediate folder name to create the cleaned request name
                        request.name = cleanRequestName(subItem.name);
                        newItems.push(request);
                    } else if (subItem.request) {
                        // This is a direct request - clean its name
                        subItem.name = cleanRequestName(subItem.name);
                        newItems.push(subItem);
                    } else if (subItem.item) {
                        // This is a folder with multiple items - process recursively
                        const processedSubItem = processItem(subItem);
                        if (processedSubItem.item && processedSubItem.item.length > 0) {
                            newItems.push(processedSubItem);
                        }
                    }
                }
                
                item.item = newItems;
            }
            
            return item;
        }
        
        // Function to clean request names
        function cleanRequestName(name) {
            if (!name) return name;
            
            // Remove controller prefixes like "Auth Controller ", "Users Controller ", etc.
            name = name.replace(/^[A-Za-z\s]*Controller\s+/i, '');
            
            // Remove HTTP method prefixes
            name = name.replace(/^(get|post|put|patch|delete)\s+/i, '');
            
            // Specific replacements for common patterns
            const replacements = {
                'health': 'Health Check',
                'register': 'Register',
                'login': 'Login',
                'verify-email': 'Verify Email',
                'complete-onboarding': 'Complete Onboarding',
                'profile': 'Get Profile',
                'dashboard-profile': 'Dashboard Profile',
                'sync': 'Sync',
                'sync-memory': 'Sync Memory',
                'classify-expense': 'Classify Expense',
                'classify-expenses': 'Classify Expenses',
                'analyze-sustainability': 'Analyze Sustainability',
                'analyze-sustainability-result': 'Get Analysis Result',
                'test': 'Test Connection',
                'providers': 'Get Providers',
                'sectors': 'Get Sectors',
                'activities': 'Get Activities',
                'all': 'Get All',
                'search': 'Search',
                'token': 'Update Token',
                '{id}': 'By ID Operations',
            };
            
            // Check for exact matches first
            const lowerName = name.toLowerCase();
            for (const [pattern, replacement] of Object.entries(replacements)) {
                if (lowerName === pattern.toLowerCase()) {
                    return replacement;
                }
            }
            
            // Check for partial matches
            for (const [pattern, replacement] of Object.entries(replacements)) {
                if (lowerName.includes(pattern.toLowerCase())) {
                    return replacement;
                }
            }
            
            // If no specific replacement found, clean up the original name
            // Capitalize first letter and clean up spacing
            name = name.charAt(0).toUpperCase() + name.slice(1);
            name = name.replace(/[-_]/g, ' '); // Replace hyphens and underscores with spaces
            name = name.replace(/\s+/g, ' ').trim(); // Clean up multiple spaces
            
            return name;
        }
        
        // Process the collection
        if (collection.item) {
            collection.item = collection.item.map(processItem);
        }
        
        // Update collection info
        collection.info.name = "Cosmo API (Optimized)";
        collection.info.description = {
            content: "API optimizada para la plataforma Cosmo de seguimiento de gastos con enfoque en sostenibilidad",
            type: "text/plain"
        };
        
        // Write optimized collection
        fs.writeFileSync(outputFile, JSON.stringify(collection, null, 2));
        console.log('✅ Collection optimized successfully');
        
    } catch (error) {
        console.error('❌ Error processing collection:', error.message);
        process.exit(1);
    }
}

// Get command line arguments
const [,, inputFile, outputFile] = process.argv;

if (!inputFile || !outputFile) {
    console.error('Usage: node postman-optimizer.js <input-file> <output-file>');
    process.exit(1);
}

optimizePostmanCollection(inputFile, outputFile);
EOF
}

# Main optimization function
optimize_collection() {
    print_info "Optimizing Postman collection structure..."
    
    if [ ! -f "$COLLECTION_FILE" ]; then
        print_error "Collection file not found: $COLLECTION_FILE"
        print_info "Run 'make postman-all' first to generate the collection"
        return 1
    fi
    
    # Create the processor script
    create_processor_script
    
    # Run the optimization
    if node /tmp/postman-optimizer.js "$COLLECTION_FILE" "$OPTIMIZED_FILE"; then
        print_success "Optimized collection saved to: $OPTIMIZED_FILE"
        
        # Replace the original with the optimized version
        cp "$OPTIMIZED_FILE" "$COLLECTION_FILE"
        print_success "Original collection updated with optimized version"
        
        # Clean up
        rm -f /tmp/postman-optimizer.js "$OPTIMIZED_FILE"
        
        return 0
    else
        print_error "Failed to optimize collection"
        return 1
    fi
}

# Add authentication to requests that need it
add_auth_to_requests() {
    print_info "Adding authentication to protected endpoints..."
    
    if [ ! -f "$COLLECTION_FILE" ]; then
        print_error "Collection file not found: $COLLECTION_FILE"
        return 1
    fi
    
    # Use jq to add Bearer token auth to specific endpoints
    jq '
    def add_auth_to_request:
        if .request then
            if (.request.url.path | join("/")) as $path |
               ($path | test("auth/profile|users/|expenses|ai/|taxonomy/sync")) then
                .request.auth = {
                    "type": "bearer",
                    "bearer": [
                        {
                            "key": "token",
                            "value": "{{authToken}}",
                            "type": "string"
                        }
                    ]
                }
            else
                .
            end
        else
            .
        end;
    
    def process_items:
        if .item then
            .item |= map(process_items | add_auth_to_request)
        else
            .
        end;
    
    process_items
    ' "$COLLECTION_FILE" > "$COLLECTION_FILE.tmp" && mv "$COLLECTION_FILE.tmp" "$COLLECTION_FILE"
    
    print_success "Authentication added to protected endpoints"
}

# Main function
main() {
    case "${1:-optimize}" in
        "optimize")
            check_jq
            check_node
            optimize_collection
            add_auth_to_requests
            ;;
        "auth")
            check_jq
            add_auth_to_requests
            ;;
        *)
            echo "Usage: $0 [optimize|auth]"
            echo ""
            echo "Commands:"
            echo "  optimize - Optimize collection structure and names (default)"
            echo "  auth     - Add authentication to protected endpoints only"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
