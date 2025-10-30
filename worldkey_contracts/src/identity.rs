use crate::ContractError;
use soroban_sdk::{
    contract, contractimpl, contracttype, panic_with_error, symbol_short, Address, Env, String,
};

#[contract]
pub struct IdentityContract;

#[contracttype]
#[derive(Clone)]
pub struct IdentityProfile {
    pub id: u64,
    pub public_key: Address,
    pub name: String,
    pub rfc: String,
    pub email: String,
    pub verified: bool,
}

#[contracttype]
pub enum DataKey {
    Owner,
    NextId,
    Identity(Address),
}

#[contractimpl]
impl IdentityContract {
    pub fn init(env: Env, owner: Address) {
        owner.require_auth();

        if env.storage().instance().has(&DataKey::Owner) {
            panic_with_error!(env, ContractError::AlreadyInitialized);
        }

        env.storage().instance().set(&DataKey::Owner, &owner);
        env.storage().instance().set(&DataKey::NextId, &0u64);
    }

    pub fn register_identity(env: Env, name: String, rfc: String, email: String) -> IdentityProfile {
        let caller = env.invoker();
        caller.require_auth();

        if env
            .storage()
            .persistent()
            .has(&DataKey::Identity(caller.clone()))
        {
            panic_with_error!(env, ContractError::IdentityExists);
        }

        let id = Self::next_id(&env);
        let profile = IdentityProfile {
            id,
            public_key: caller.clone(),
            name,
            rfc,
            email: email.clone(),
            verified: false,
        };

        env.storage()
            .persistent()
            .set(&DataKey::Identity(caller.clone()), &profile);

        Self::emit_created(&env, &profile);

        profile
    }

    pub fn verify_identity(env: Env, account: Address) -> IdentityProfile {
        let owner = Self::owner(&env);
        owner.require_auth();

        let mut profile: IdentityProfile = env
            .storage()
            .persistent()
            .get(&DataKey::Identity(account.clone()))
            .unwrap_or_else(|| panic_with_error!(env, ContractError::IdentityNotFound));

        if profile.verified {
            return profile;
        }

        profile.verified = true;
        env.storage()
            .persistent()
            .set(&DataKey::Identity(account.clone()), &profile);

        Self::emit_verified(&env, &profile);
        profile
    }

    pub fn get_identity(env: Env, account: Address) -> Option<IdentityProfile> {
        env.storage().persistent().get(&DataKey::Identity(account))
    }

    pub fn is_verified(env: Env, account: Address) -> bool {
        env.storage()
            .persistent()
            .get::<_, IdentityProfile>(&DataKey::Identity(account))
            .map(|profile| profile.verified)
            .unwrap_or(false)
    }

    fn owner(env: &Env) -> Address {
        env.storage()
            .instance()
            .get(&DataKey::Owner)
            .unwrap_or_else(|| panic_with_error!(env.clone(), ContractError::NotInitialized))
    }

    fn next_id(env: &Env) -> u64 {
        let current = env
            .storage()
            .instance()
            .get::<_, u64>(&DataKey::NextId)
            .unwrap_or(0);
        let next = current
            .checked_add(1)
            .unwrap_or_else(|| panic_with_error!(env.clone(), ContractError::Overflow));
        env.storage().instance().set(&DataKey::NextId, &next);
        next
    }

    fn emit_created(env: &Env, profile: &IdentityProfile) {
        env.events().publish(
            (
                symbol_short!("identity"),
                symbol_short!("created"),
                profile.public_key.clone(),
            ),
            profile.clone(),
        );
    }

    fn emit_verified(env: &Env, profile: &IdentityProfile) {
        env.events().publish(
            (
                symbol_short!("identity"),
                symbol_short!("verified"),
                profile.public_key.clone(),
            ),
            profile.clone(),
        );
    }
}
