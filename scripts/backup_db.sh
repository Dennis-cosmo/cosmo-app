#!/bin/bash

# -------------------------------
# COSMO - Database Backup Script
# -------------------------------

# -------------------------------
# Constants and Initialization
# -------------------------------

# Get script and parent directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PARENT_DIR="$(dirname "$SCRIPT_DIR")"
CONNECTION_TYPE="local"
SCHEMA_ONLY=false
BACKUP_TYPE="full"

# -------------------------------
# Functions
# -------------------------------

# Function to display formatted messages
log_message() {
    local level=$1
    local message=$2
    echo "[$level] $message"
}

# Parse command line arguments
parse_arguments() {
    for arg in "$@"; do
        if [ "$arg" == "--schema-only" ]; then
            SCHEMA_ONLY=true
            BACKUP_TYPE="schema"
        elif [ "$arg" == "--full" ]; then
            SCHEMA_ONLY=false
            BACKUP_TYPE="full"
        elif [ "$arg" == "local" ] || [ "$arg" == "prod" ] || [ "$arg" == "dev" ]; then
            CONNECTION_TYPE="$arg"
        fi
    done

    log_message "INFO" "Script directory: $SCRIPT_DIR"
    log_message "INFO" "Parent directory: $PARENT_DIR"
    log_message "INFO" "Connection type: $CONNECTION_TYPE"
    log_message "INFO" "Backup type: $BACKUP_TYPE"
}

# Load environment variables but handle CRLF line endings
load_environment() {
    # Determine which environment file to use
    ENV_FILE="$PARENT_DIR/.env"
    if [ "$CONNECTION_TYPE" == "prod" ]; then
        ENV_FILE="$PARENT_DIR/.env.hetzner.production"
    elif [ "$CONNECTION_TYPE" == "dev" ]; then
        ENV_FILE="$PARENT_DIR/.env.dev"
    fi

    log_message "INFO" "Using environment file: $ENV_FILE"

    # Check if environment file exists
    if [ ! -f "$ENV_FILE" ]; then
        log_message "ERROR" "Environment file $ENV_FILE not found."
        log_message "INFO" "Available .env files:"
        ls -la "$PARENT_DIR"/.env* 2>/dev/null || echo "No .env files found"
        exit 1
    fi

    log_message "INFO" "Loading environment variables..."

    # Handle CRLF line endings by converting them inline
    while IFS= read -r line || [ -n "$line" ]; do
        # Remove carriage returns
        line=$(echo "$line" | tr -d '\r')

        # Skip comments and empty lines
        if [[ ! "$line" =~ ^# && -n "$line" ]]; then
            # Extract variable name and value (handling comments at end of line)
            var_name=$(echo "$line" | cut -d '=' -f1)
            var_value=$(echo "$line" | cut -d '=' -f2- | sed 's/\s*#.*$//')

            # Export the variable
            export "$var_name=$var_value"
        fi
    done <"$ENV_FILE"

    log_message "INFO" "Environment variables loaded:"
    env | grep -E "DATABASE|POSTGRES|DB_" | grep -v "_PASSWORD" | sort
}

# Initialize configuration
initialize_config() {
    # Setup directories and filenames
    BACKUP_DIR="$PARENT_DIR/backups"
    OUTPUT_DIR="$SCRIPT_DIR/tmp"
    TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
    SCHEMA_DUMP_FILE="$OUTPUT_DIR/schema_dump_$TIMESTAMP.sql"
    FULL_BACKUP_FILE="$BACKUP_DIR/cosmo_backup_$TIMESTAMP.sql"
    
    # Set container name based on connection type
    if [ "$CONNECTION_TYPE" == "local" ]; then
        DB_CONTAINER="cosmo-dev-api"
    elif [ "$CONNECTION_TYPE" == "prod" ]; then
        DB_CONTAINER="cosmo-prod-api"
    else
        DB_CONTAINER="cosmo-dev-api"
    fi

    # Create necessary directories
    mkdir -p "$BACKUP_DIR"
    mkdir -p "$OUTPUT_DIR"

    log_message "INFO" "Backup directory: $BACKUP_DIR"
    log_message "INFO" "Output directory: $OUTPUT_DIR"
    log_message "INFO" "Using container: $DB_CONTAINER"
}

# Check if Docker container is running (for local mode)
check_container_running() {
    if [ "$CONNECTION_TYPE" == "local" ]; then
        log_message "INFO" "Checking if container '$DB_CONTAINER' is running..."

        if ! docker ps --format '{{.Names}}' | grep -q "^$DB_CONTAINER$"; then
            log_message "ERROR" "Container '$DB_CONTAINER' is not running."
            log_message "INFO" "Available containers:"
            docker ps --format '{{.Names}}'
            exit 1
        fi

        log_message "INFO" "Container is running."
    fi
}

# Validate backup file
validate_backup_file() {
    local file_path=$1
    local file_type=$2

    # Check if file exists
    if [ ! -f "$file_path" ]; then
        log_message "ERROR" "Backup file does not exist: $file_path"
        return 1
    fi

    # Check if file has content
    if [ ! -s "$file_path" ]; then
        log_message "ERROR" "Backup file is empty: $file_path"
        return 1
    fi

    # Get file size
    local file_size=$(du -h "$file_path" | cut -f1)
    log_message "INFO" "File size: $file_size"

    # Basic content validation
    if ! grep -q "PostgreSQL database dump" "$file_path"; then
        log_message "WARNING" "Backup file does not contain expected PostgreSQL header."
    fi

    # Check permissions
    local file_permissions=$(ls -la "$file_path" | awk '{print $1}')
    log_message "INFO" "File permissions: $file_permissions"

    log_message "SUCCESS" "$file_type saved to: $file_path"
    return 0
}

# Perform database backup operation directly (not in container)
perform_direct_backup() {
    local operation=$1
    local output_file=$2
    local operation_args=$3

    log_message "INFO" "Running $operation using direct connection method..."

    # Execute pg_dump directly on local machine
    log_message "INFO" "Executing pg_dump directly..."
    
    # Use individual variables from environment (similar to the example)
    log_message "INFO" "Using individual database variables from environment"
    
    # For local mode, use localhost instead of postgres hostname
    local db_host="$DATABASE_HOST"
    if [ "$CONNECTION_TYPE" == "local" ]; then
        db_host="localhost"
        log_message "INFO" "Local mode detected, using localhost instead of $DATABASE_HOST"
    fi
    
    PGPASSWORD="$POSTGRES_PASSWORD" pg_dump -h "$db_host" -p "$DATABASE_PORT" -U "$DATABASE_USER" -d "$DATABASE_DB" $operation_args -f "$output_file"

    # Check if the backup was successful
    if [ -f "$output_file" ] && [ -s "$output_file" ]; then
        log_message "INFO" "Backup file created successfully: $output_file"
        return 0
    else
        log_message "ERROR" "Backup file creation failed or file is empty"
        return 1
    fi
}

# Perform remote database operation
perform_remote_operation() {
    local operation=$1
    local output_file=$2
    local operation_args=$3

    log_message "INFO" "Running $operation on remote database..."

    # Use the connection string from environment
    if [ -n "$DATABASE_URL" ]; then
        log_message "INFO" "Using DATABASE_URL from environment"
        pg_dump "$DATABASE_URL" $operation_args -f "$output_file"
    else
        # Fallback to individual variables
        PGPASSWORD="$POSTGRES_PASSWORD" pg_dump -h "$DATABASE_HOST" -p "$DATABASE_PORT" -U "$POSTGRES_USER" -d "$POSTGRES_DB" $operation_args -f "$output_file"
    fi

    return $?
}

# Schema dump function
perform_schema_dump() {
    log_message "INFO" "Creating schema dump..."
    local operation_args="--schema-only"
    local success=false

    log_message "INFO" "Using direct connection mode"

    if perform_direct_backup "schema dump" "$SCHEMA_DUMP_FILE" "$operation_args"; then
        success=true
    fi

    if [ "$success" = true ]; then
        validate_backup_file "$SCHEMA_DUMP_FILE" "Schema dump"
        return $?
    else
        log_message "ERROR" "Failed to create schema dump."
        return 1
    fi
}

# Full database backup function
perform_full_backup() {
    log_message "INFO" "Creating full backup..."
    local operation_args="-F p"
    local success=false

    log_message "INFO" "Using direct connection mode"

    if perform_direct_backup "full backup" "$FULL_BACKUP_FILE" "$operation_args"; then
        success=true
    fi

    if [ "$success" = true ]; then
        validate_backup_file "$FULL_BACKUP_FILE" "Backup"
        return $?
    else
        log_message "ERROR" "Failed to create backup."
        return 1
    fi
}

# Cleanup old backups
cleanup_old_backups() {
    local retention_days=${BACKUP_RETENTION_DAYS:-30}
    log_message "INFO" "Cleaning up backups older than $retention_days days..."
    
    find "$BACKUP_DIR" -name "cosmo_backup_*.sql" -mtime +$retention_days -delete
    find "$OUTPUT_DIR" -name "schema_dump_*.sql" -mtime +$retention_days -delete
    
    log_message "INFO" "Cleanup completed."
}

# Main function
main() {
    log_message "INFO" "Starting Cosmo database backup operation..."

    # Parse command line arguments
    parse_arguments "$@"

    # Load environment variables
    load_environment

    # Initialize configuration
    initialize_config

    # Perform requested operation
    if [ "$SCHEMA_ONLY" = true ]; then
        log_message "INFO" "Running schema-only backup"
        if ! perform_schema_dump; then
            log_message "ERROR" "Schema backup failed."
            exit 1
        fi
    else
        log_message "INFO" "Running full database backup"
        if ! perform_full_backup; then
            log_message "ERROR" "Full backup failed."
            exit 1
        fi
    fi

    # Cleanup old backups
    cleanup_old_backups

    log_message "INFO" "Backup operation completed successfully."
}

# -------------------------------
# Main Execution
# -------------------------------

# Call main function with all arguments
main "$@"
