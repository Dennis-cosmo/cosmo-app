#!/bin/bash

# ----------------------------------------
# 📋 Postman Collection Generator Script
# ----------------------------------------

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
API_URL="${API_URL:-http://localhost:4000}"
API_PORT="${API_PORT:-4000}"
DOCS_DIR="docs"
API_DIR="$DOCS_DIR/api"
POSTMAN_DIR="$DOCS_DIR/postman"
PRODUCTION_URL="${PRODUCTION_URL:-https://your-production-domain.com}"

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

print_section() {
    echo -e "${BLUE}📋 $1${NC}"
    echo "----------------------------------------"
}

# Check if API is running
check_api_health() {
    print_info "Checking if API is running on $API_URL..."
    
    if curl -s "$API_URL/health" > /dev/null 2>&1; then
        print_success "API is responding"
        return 0
    else
        print_error "API not responding on $API_URL"
        print_info "Make sure to run: make docker_up"
        return 1
    fi
}

# Create directories
create_directories() {
    print_info "Creating documentation directories..."
    mkdir -p "$API_DIR"
    mkdir -p "$POSTMAN_DIR"
    print_success "Directories created"
}

# Generate OpenAPI schema
generate_schema() {
    print_section "Generating OpenAPI Schema"
    
    local schema_file="$API_DIR/openapi-schema.json"
    
    if curl -s "$API_URL/api-json" > "$schema_file"; then
        print_success "Schema saved to $schema_file"
        return 0
    else
        print_error "Failed to generate schema from $API_URL/api-json"
        return 1
    fi
}

# Install openapi-to-postmanv2 if needed
install_converter() {
    if command -v openapi2postmanv2 >/dev/null 2>&1; then
        print_info "openapi2postmanv2 already installed"
        return 0
    fi
    
    print_warning "openapi2postmanv2 not found. Installing..."
    if npm install -g openapi-to-postmanv2; then
        print_success "openapi2postmanv2 installed successfully"
        return 0
    else
        print_error "Failed to install openapi2postmanv2"
        return 1
    fi
}

# Generate Postman collection
generate_collection() {
    print_section "Generating Postman Collection"
    
    local schema_file="$API_DIR/openapi-schema.json"
    local collection_file="$POSTMAN_DIR/cosmo-api.postman_collection.json"
    
    if [ ! -f "$schema_file" ]; then
        print_error "Schema file not found: $schema_file"
        return 1
    fi
    
    if openapi2postmanv2 -s "$schema_file" -o "$collection_file" -p; then
        print_success "Postman collection generated: $collection_file"
        
        # Optimize the collection structure and names
        print_info "Optimizing collection structure..."
        if ./docs/scripts/optimize-postman.sh optimize; then
            print_success "Collection optimized successfully"
        else
            print_warning "Collection optimization failed, but basic collection is available"
        fi
        
        return 0
    else
        print_error "Failed to generate Postman collection"
        return 1
    fi
}

# Generate local environment
generate_local_env() {
    print_section "Generating Local Environment"
    
    local env_file="$POSTMAN_DIR/cosmo-local.postman_environment.json"
    
    cat > "$env_file" << EOF
{
    "id": "cosmo-local-env",
    "name": "Cosmo Local Environment",
    "values": [
        {
            "key": "baseUrl",
            "value": "$API_URL",
            "enabled": true
        },
        {
            "key": "authToken",
            "value": "",
            "enabled": true,
            "type": "secret"
        }
    ],
    "_postman_variable_scope": "environment"
}
EOF
    
    print_success "Local environment generated: $env_file"
}

# Generate production environment
generate_prod_env() {
    print_section "Generating Production Environment"
    
    local env_file="$POSTMAN_DIR/cosmo-production.postman_environment.json"
    
    cat > "$env_file" << EOF
{
    "id": "cosmo-prod-env",
    "name": "Cosmo Production Environment",
    "values": [
        {
            "key": "baseUrl",
            "value": "$PRODUCTION_URL",
            "enabled": true
        },
        {
            "key": "authToken",
            "value": "",
            "enabled": true,
            "type": "secret"
        }
    ],
    "_postman_variable_scope": "environment"
}
EOF
    
    print_success "Production environment generated: $env_file"
}

# Test API health endpoint
test_health() {
    print_section "Testing API Health"
    
    if command -v jq >/dev/null 2>&1; then
        curl -s "$API_URL/health" | jq '.' || print_warning "Health endpoint returned non-JSON response"
    else
        curl -s "$API_URL/health" || print_warning "Health endpoint not responding"
    fi
}

# Open API docs in browser
open_docs() {
    print_section "Opening API Documentation"
    
    local docs_url="$API_URL/api"
    
    if command -v xdg-open >/dev/null 2>&1; then
        xdg-open "$docs_url"
        print_success "Opening $docs_url in browser"
    elif command -v open >/dev/null 2>&1; then
        open "$docs_url"
        print_success "Opening $docs_url in browser"
    else
        print_info "API documentation available at: $docs_url"
    fi
}

# Print final instructions
print_instructions() {
    echo ""
    print_section "Setup Complete! 🎉"
    echo ""
    echo "📁 Generated files:"
    echo "   📄 $API_DIR/openapi-schema.json"
    echo "   📋 $POSTMAN_DIR/cosmo-api.postman_collection.json"
    echo "   🌍 $POSTMAN_DIR/cosmo-local.postman_environment.json"
    echo "   🌍 $POSTMAN_DIR/cosmo-production.postman_environment.json"
    echo ""
    echo "📖 Next steps:"
    echo "   1. Import the collection file into Postman"
    echo "   2. Import the environment files into Postman"
    echo "   3. Set the authToken variable after logging in"
    echo "   4. Start testing your API endpoints!"
    echo ""
}

# Main function
main() {
    case "${1:-all}" in
        "health")
            check_api_health
            ;;
        "schema")
            create_directories
            check_api_health && generate_schema
            ;;
        "collection")
            install_converter
            generate_collection
            ;;
        "env")
            create_directories
            generate_local_env
            generate_prod_env
            ;;
        "docs")
            open_docs
            ;;
        "test")
            test_health
            ;;
        "all")
            print_section "Generating Complete Postman Setup"
            create_directories
            
            if check_api_health; then
                generate_schema
                install_converter
                generate_collection
            else
                print_error "Cannot generate collection without running API"
                exit 1
            fi
            
            generate_local_env
            generate_prod_env
            print_instructions
            ;;
        *)
            echo "Usage: $0 [health|schema|collection|env|docs|test|all]"
            echo ""
            echo "Commands:"
            echo "  health     - Check if API is responding"
            echo "  schema     - Generate OpenAPI schema only"
            echo "  collection - Generate Postman collection only"
            echo "  env        - Generate environment files only"
            echo "  docs       - Open API documentation in browser"
            echo "  test       - Test API health endpoint"
            echo "  all        - Generate complete setup (default)"
            exit 1
            ;;
    esac
}

# Run main function with all arguments
main "$@"
