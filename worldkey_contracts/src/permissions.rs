use crate::{document, identity, ContractError};
use soroban_sdk::{
    contract, contractimpl, contracttype, panic_with_error, symbol_short, Address, Env, Vec,
};

#[contract]
pub struct PermissionsContract;

#[contracttype]
pub enum DataKey {
    Admin,
    IdentityContract,
    DocumentContract,
    Permissions(Address),
}

#[contractimpl]
impl PermissionsContract {
    pub fn init(env: Env, identity_contract: Address, document_contract: Address) {
        let invoker = env.invoker();
        invoker.require_auth();

        if env.storage().instance().has(&DataKey::IdentityContract) {
            panic_with_error!(env, ContractError::AlreadyInitialized);
        }

        env.storage().instance().set(&DataKey::IdentityContract, &identity_contract);
        env.storage().instance().set(&DataKey::DocumentContract, &document_contract);
        env.storage().instance().set(&DataKey::Admin, &invoker);
    }

    pub fn grant_permission(
        env: Env,
        owner: Address,
        target: Address,
        doc_id: u64,
    ) -> Vec<u64> {
        owner.require_auth();
        Self::assert_identity_exists(&env, &owner);
        Self::assert_identity_exists(&env, &target);

        let document_contract = Self::document_contract(&env);
        let document_client = document::DocumentContractClient::new(&env, &document_contract);
        document_client.share_document(&owner, &doc_id, &target);

        let list = Self::store_permission(&env, &target, doc_id, true);
        Self::emit_granted(&env, doc_id, &owner, &target);
        list
    }

    pub fn revoke_permission(
        env: Env,
        owner: Address,
        target: Address,
        doc_id: u64,
    ) -> Vec<u64> {
        owner.require_auth();
        Self::assert_identity_exists(&env, &owner);

        let document_contract = Self::document_contract(&env);
        let document_client = document::DocumentContractClient::new(&env, &document_contract);
        document_client.revoke_access(&owner, &doc_id, &target);

        let list = Self::store_permission(&env, &target, doc_id, false);
        Self::emit_revoked(&env, doc_id, &owner, &target);
        list
    }

    pub fn get_permissions(env: Env, target: Address) -> Vec<u64> {
        env.storage()
            .persistent()
            .get::<_, Vec<u64>>(&DataKey::Permissions(target))
            .unwrap_or_else(|| Vec::new(&env))
    }

    fn identity_contract(env: &Env) -> Address {
        env.storage()
            .instance()
            .get(&DataKey::IdentityContract)
            .unwrap_or_else(|| panic_with_error!(env.clone(), ContractError::NotInitialized))
    }

    fn document_contract(env: &Env) -> Address {
        env.storage()
            .instance()
            .get(&DataKey::DocumentContract)
            .unwrap_or_else(|| panic_with_error!(env.clone(), ContractError::NotInitialized))
    }

    fn assert_identity_exists(env: &Env, address: &Address) {
        let contract = Self::identity_contract(env);
        let client = identity::IdentityContractClient::new(env, &contract);
        if client.get_identity(address).is_none() {
            panic_with_error!(env.clone(), ContractError::IdentityNotFound);
        }
    }

    fn store_permission(env: &Env, target: &Address, doc_id: u64, add: bool) -> Vec<u64> {
        let mut list = env
            .storage()
            .persistent()
            .get::<_, Vec<u64>>(&DataKey::Permissions(target.clone()))
            .unwrap_or_else(|| Vec::new(env));

        if add {
            for existing in list.iter() {
                if existing == doc_id {
                    env.storage()
                        .persistent()
                        .set(&DataKey::Permissions(target.clone()), &list);
                    return list;
                }
            }
            list.push_back(doc_id);
        } else {
            let mut next = Vec::new(env);
            for value in list.iter() {
                if value != doc_id {
                    next.push_back(value);
                }
            }
            list = next;
        }

        env.storage()
            .persistent()
            .set(&DataKey::Permissions(target.clone()), &list);
        list
    }

    fn emit_granted(env: &Env, doc_id: u64, owner: &Address, target: &Address) {
        env.events().publish(
            (
                symbol_short!("perm"),
                symbol_short!("granted"),
                doc_id,
            ),
            (owner.clone(), target.clone()),
        );
    }

    fn emit_revoked(env: &Env, doc_id: u64, owner: &Address, target: &Address) {
        env.events().publish(
            (
                symbol_short!("perm"),
                symbol_short!("revoked"),
                doc_id,
            ),
            (owner.clone(), target.clone()),
        );
    }
}
