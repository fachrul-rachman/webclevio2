--
-- PostgreSQL database dump
--

\restrict 3yzWBJekEBfbu64JqsozlMqg1tdppnDe334W6P2X0EGxNrzQA0wQpXVsvtNUYqN

-- Dumped from database version 16.10 (Ubuntu 16.10-0ubuntu0.24.04.1)
-- Dumped by pg_dump version 16.10 (Ubuntu 16.10-0ubuntu0.24.04.1)

-- Started on 2025-10-01 15:53:59 WIB

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 2 (class 3079 OID 47449)
-- Name: vector; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA public;


--
-- TOC entry 3574 (class 0 OID 0)
-- Dependencies: 2
-- Name: EXTENSION vector; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION vector IS 'vector data type and ivfflat and hnsw access methods';


--
-- TOC entry 889 (class 1247 OID 47549)
-- Name: agentstatus; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.agentstatus AS ENUM (
    'ACTIVE',
    'INACTIVE',
    'DELETED'
);


ALTER TYPE public.agentstatus OWNER TO postgres;

--
-- TOC entry 895 (class 1247 OID 47562)
-- Name: executionstatus; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.executionstatus AS ENUM (
    'PENDING',
    'RUNNING',
    'COMPLETED',
    'FAILED',
    'CANCELLED'
);


ALTER TYPE public.executionstatus OWNER TO postgres;

--
-- TOC entry 892 (class 1247 OID 47556)
-- Name: tooltype; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.tooltype AS ENUM (
    'BUILTIN',
    'CUSTOM'
);


ALTER TYPE public.tooltype OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 220 (class 1259 OID 47600)
-- Name: agent_tools; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.agent_tools (
    agent_id uuid NOT NULL,
    tool_id uuid NOT NULL,
    config jsonb,
    id integer NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone
);


ALTER TABLE public.agent_tools OWNER TO postgres;

--
-- TOC entry 218 (class 1259 OID 47582)
-- Name: agents; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.agents (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    name character varying(255) NOT NULL,
    config jsonb NOT NULL,
    status public.agentstatus,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone
);


ALTER TABLE public.agents OWNER TO postgres;

--
-- TOC entry 216 (class 1259 OID 47205)
-- Name: alembic_version; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.alembic_version (
    version_num character varying(32) NOT NULL
);


ALTER TABLE public.alembic_version OWNER TO postgres;

--
-- TOC entry 221 (class 1259 OID 47609)
-- Name: auth_tokens; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.auth_tokens (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    service character varying(50) NOT NULL,
    access_token character varying NOT NULL,
    refresh_token character varying,
    scope character varying[] NOT NULL,
    expires_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone
);


ALTER TABLE public.auth_tokens OWNER TO postgres;

--
-- TOC entry 223 (class 1259 OID 47627)
-- Name: embeddings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.embeddings (
    id uuid NOT NULL,
    agent_id uuid NOT NULL,
    content text NOT NULL,
    embedding public.vector(1536) NOT NULL,
    metadata jsonb,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone
);


ALTER TABLE public.embeddings OWNER TO postgres;

--
-- TOC entry 222 (class 1259 OID 47618)
-- Name: executions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.executions (
    id uuid NOT NULL,
    agent_id uuid NOT NULL,
    input jsonb,
    output jsonb,
    status public.executionstatus,
    duration_ms integer,
    error_message character varying,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone,
    session_id character varying(255)
);


ALTER TABLE public.executions OWNER TO postgres;

--
-- TOC entry 219 (class 1259 OID 47591)
-- Name: tools; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tools (
    id uuid NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    schema jsonb NOT NULL,
    type public.tooltype NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone
);


ALTER TABLE public.tools OWNER TO postgres;

--
-- TOC entry 217 (class 1259 OID 47573)
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id uuid NOT NULL,
    email character varying(255) NOT NULL,
    password_hash character varying(255) NOT NULL,
    is_active boolean,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone,
    api_key character varying(128) NOT NULL
);


ALTER TABLE public.users OWNER TO postgres;

--
-- TOC entry 3415 (class 2606 OID 47607)
-- Name: agent_tools agent_tools_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.agent_tools
    ADD CONSTRAINT agent_tools_pkey PRIMARY KEY (agent_id, tool_id, id);


--
-- TOC entry 3409 (class 2606 OID 47589)
-- Name: agents agents_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.agents
    ADD CONSTRAINT agents_pkey PRIMARY KEY (id);


--
-- TOC entry 3402 (class 2606 OID 47209)
-- Name: alembic_version alembic_version_pkc; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.alembic_version
    ADD CONSTRAINT alembic_version_pkc PRIMARY KEY (version_num);


--
-- TOC entry 3418 (class 2606 OID 47616)
-- Name: auth_tokens auth_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.auth_tokens
    ADD CONSTRAINT auth_tokens_pkey PRIMARY KEY (id);


--
-- TOC entry 3424 (class 2606 OID 47634)
-- Name: embeddings embeddings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.embeddings
    ADD CONSTRAINT embeddings_pkey PRIMARY KEY (id);


--
-- TOC entry 3421 (class 2606 OID 47625)
-- Name: executions executions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.executions
    ADD CONSTRAINT executions_pkey PRIMARY KEY (id);


--
-- TOC entry 3413 (class 2606 OID 47598)
-- Name: tools tools_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tools
    ADD CONSTRAINT tools_pkey PRIMARY KEY (id);


--
-- TOC entry 3405 (class 2606 OID 52949)
-- Name: users uq_users_api_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT uq_users_api_key UNIQUE (api_key);


--
-- TOC entry 3407 (class 2606 OID 47580)
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- TOC entry 3416 (class 1259 OID 47608)
-- Name: ix_agent_tools_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_agent_tools_id ON public.agent_tools USING btree (id);


--
-- TOC entry 3410 (class 1259 OID 47590)
-- Name: ix_agents_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_agents_user_id ON public.agents USING btree (user_id);


--
-- TOC entry 3419 (class 1259 OID 47617)
-- Name: ix_auth_tokens_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_auth_tokens_user_id ON public.auth_tokens USING btree (user_id);


--
-- TOC entry 3425 (class 1259 OID 47635)
-- Name: ix_embeddings_agent_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_embeddings_agent_id ON public.embeddings USING btree (agent_id);


--
-- TOC entry 3422 (class 1259 OID 47626)
-- Name: ix_executions_agent_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_executions_agent_id ON public.executions USING btree (agent_id);


--
-- TOC entry 3411 (class 1259 OID 47599)
-- Name: ix_tools_name; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_tools_name ON public.tools USING btree (name);


--
-- TOC entry 3403 (class 1259 OID 47581)
-- Name: ix_users_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_users_email ON public.users USING btree (email);


-- Completed on 2025-10-01 15:53:59 WIB

--
-- PostgreSQL database dump complete
--

\unrestrict 3yzWBJekEBfbu64JqsozlMqg1tdppnDe334W6P2X0EGxNrzQA0wQpXVsvtNUYqN